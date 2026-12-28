import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { type BoardItem, BOARDS } from "@/content/boards";
import { PROJECTS } from "@/content/projects";
import { arrowPoints, layoutBoard } from "./layout";

// Checks every board's data. How the text fits is measured in a real browser,
// in e2e/boards.spec.ts.

/** Clear space between a frame's edge and what is in it. */
const MARGIN = 56;
/** Clear space between two boxes. */
const GAP = 20;

type Box = Extract<BoardItem, { height: number }>;
const isBox = (item: BoardItem): item is Box => "height" in item;
const nameOf = (item: BoardItem) =>
  ("title" in item && item.title) ||
  ("text" in item && item.text) ||
  ("alt" in item && item.alt) ||
  item.kind;

const contains = (outer: Box, inner: Box) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

const areTooClose = (a: Box, b: Box, gap = GAP) =>
  a.x < b.x + b.width + gap &&
  b.x < a.x + a.width + gap &&
  a.y < b.y + b.height + gap &&
  b.y < a.y + a.height + gap;

it("has a project for every board", () => {
  const slugs = PROJECTS.map(({ slug }) => slug);
  for (const slug of Object.keys(BOARDS)) expect(slugs).toContain(slug);
});

describe.each(Object.entries(BOARDS))("%s board", (_slug, spec) => {
  const frames = spec.rows.flatMap((row) =>
    row.frames.map((frame) => ({ ...frame, height: row.height })),
  );

  it("has two to four frames, joined in order", () => {
    expect(frames.length).toBeGreaterThanOrEqual(2);
    expect(frames.length).toBeLessThanOrEqual(4);
    expect(spec.links).toHaveLength(frames.length - 1);
    expect(new Set(frames.map(({ title }) => title)).size).toBe(frames.length);
  });

  it("shows a frame it has on the project page", () => {
    if (spec.pageFrame === undefined) return;
    expect(frames.map(({ title }) => title)).toContain(spec.pageFrame);
  });

  it("joins the frames edge to edge", () => {
    const { frames: placed, links } = layoutBoard(spec);
    links.forEach(({ points }, index) => {
      const to = placed[index + 1];
      const [x, y] = points[points.length - 1];
      expect(x).toBeGreaterThanOrEqual(to.x);
      expect(x).toBeLessThanOrEqual(to.x + to.width);
      expect([to.y, to.y + to.height / 2]).toContain(y);
    });
  });

  it("keeps everything inside its frame, with room around it", () => {
    const problems = frames.flatMap((frame) =>
      frame.items
        .filter(
          (item) =>
            Math.min(
              item.x,
              item.y,
              frame.width - item.x - item.width,
              isBox(item) ? frame.height - item.y - item.height : Infinity,
            ) < MARGIN,
        )
        .map((item) => `${frame.title}: ${nameOf(item)}`),
    );
    expect(problems).toEqual([]);
  });

  it("has no boxes on top of each other", () => {
    const problems: string[] = [];
    for (const frame of frames) {
      const boxes = frame.items.filter(isBox);
      boxes.forEach((a, index) => {
        for (const b of boxes.slice(index + 1)) {
          // Bars in a chart and shapes in a diagram sit close on purpose.
          const isDrawing =
            a.kind === b.kind && (a.kind === "bar" || a.kind === "shape");
          const isGroup =
            (a.kind === "band" && contains(a, b)) ||
            (b.kind === "band" && contains(b, a));
          if (!isGroup && areTooClose(a, b, isDrawing ? 0 : GAP)) {
            problems.push(`${frame.title}: ${nameOf(a)} / ${nameOf(b)}`);
          }
        }
      });
    }
    expect(problems).toEqual([]);
  });

  it("points every arrow at something", () => {
    const problems: string[] = [];
    for (const { title, items, arrows = [] } of frames) {
      const ids = items.flatMap(({ id }) => id ?? []);
      expect(new Set(ids).size).toBe(ids.length);
      for (const arrow of arrows) {
        const points = arrowPoints(arrow, items);
        const [x, y] = points[points.length - 1];
        const lands = items
          .filter(isBox)
          .some(
            (box) =>
              x >= box.x - 2 &&
              x <= box.x + box.width + 2 &&
              y >= box.y - 2 &&
              y <= box.y + box.height + 2,
          );
        if ("plain" in arrow && arrow.plain) continue;
        expect(arrow.label).toBeTruthy();
        if (!lands) problems.push(`${title}: ${arrow.label}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("has every picture, with alt text", () => {
    for (const { items } of frames) {
      for (const item of items) {
        if (item.kind !== "image") continue;
        expect(existsSync(path.join("public", item.src)), item.src).toBe(true);
        expect(item.alt.trim()).not.toBe("");
      }
    }
  });
});
