import { describe, expect, it } from "vitest";
import {
  boardOrigin,
  type Camera,
  clampCamera,
  fitCamera,
  MAX_SCALE,
  mixCameras,
  pageAspect,
  pageCamera,
  sectionCamera,
  zoomAt,
} from "./camera";
import { arrowPoints } from "./layout";
import { card } from "@/content/boards/items";

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const FRAME = { x: 1120, y: 0, width: 1880, height: 1040 };

/** Where a point of the board lands on screen. */
function toScreen(camera: Camera, size: typeof DESKTOP, x: number, y: number) {
  const { left, top } = boardOrigin(camera, size);
  return [left + x * camera.scale, top + y * camera.scale];
}

describe("camera", () => {
  it("fits a section between the controls", () => {
    const camera = fitCamera(DESKTOP, FRAME);
    const [left, top] = toScreen(camera, DESKTOP, FRAME.x, FRAME.y);
    const [right, bottom] = toScreen(
      camera,
      DESKTOP,
      FRAME.x + FRAME.width,
      FRAME.y + FRAME.height,
    );
    expect(left).toBeCloseTo(256);
    expect(right).toBeLessThanOrEqual(DESKTOP.width - 16);
    expect(top).toBeGreaterThanOrEqual(80);
    expect(bottom).toBeLessThanOrEqual(DESKTOP.height - 88);
  });

  it("opens a section at a readable size on a phone, from its left edge", () => {
    const camera = sectionCamera(PHONE, FRAME);
    expect(camera.scale).toBe(0.52);
    const [left, top] = toScreen(camera, PHONE, FRAME.x, FRAME.y);
    expect(left).toBeCloseTo(12);
    expect(top).toBeGreaterThan(80);
  });

  it.each([
    { width: 1132, height: 706 },
    { width: 322, height: 296 },
  ])("shows one whole frame on the page at $width wide", (size) => {
    const camera = pageCamera(size, FRAME);
    const [left, titleTop] = toScreen(camera, size, FRAME.x, FRAME.y - 108);
    const [right, bottom] = toScreen(
      camera,
      size,
      FRAME.x + FRAME.width,
      FRAME.y + FRAME.height,
    );
    expect(left).toBeGreaterThan(0);
    expect(right).toBeLessThan(size.width);
    expect(titleTop).toBeGreaterThan(0);
    expect(bottom).toBeLessThan(size.height);
  });

  it("keeps the point under the pointer still while zooming", () => {
    const before = fitCamera(DESKTOP, FRAME);
    const pointer = { x: 900, y: 400 };
    const { left, top } = boardOrigin(before, DESKTOP);
    const x = (pointer.x - left) / before.scale;
    const y = (pointer.y - top) / before.scale;

    const after = zoomAt(before, DESKTOP, pointer, 1.7);
    expect(after.scale).toBeCloseTo(before.scale * 1.7);
    expect(toScreen(after, DESKTOP, x, y)[0]).toBeCloseTo(pointer.x);
    expect(toScreen(after, DESKTOP, x, y)[1]).toBeCloseTo(pointer.y);
    expect(zoomAt(before, DESKTOP, pointer, 100).scale).toBe(MAX_SCALE);
  });

  it("starts and ends a glide exactly where it should", () => {
    const from = pageCamera(DESKTOP, FRAME);
    const to = sectionCamera(PHONE, FRAME);
    for (const [progress, camera] of [
      [0, from],
      [1, to],
    ] as const) {
      const mixed = mixCameras(from, to, progress);
      for (const key of ["x", "y", "scale", "offsetX", "offsetY"] as const) {
        expect(mixed[key]).toBeCloseTo(camera[key]);
      }
    }
  });

  it("cannot lose the board", () => {
    const camera = fitCamera(DESKTOP, FRAME);
    const lost = clampCamera({ ...camera, x: -9999, y: 9999 }, FRAME);
    expect([lost.x, lost.y]).toEqual([FRAME.x, FRAME.y + FRAME.height]);
  });
});

describe("arrows", () => {
  const items = [
    card([0, 0, 100, 100], "A", "", { id: "a" }),
    card([200, 0, 100, 100], "B", "", { id: "b" }),
    card([200, 200, 100, 100], "C", "", { id: "c" }),
  ];

  it.each([
    [
      "a",
      "b",
      [
        [100, 50],
        [200, 50],
      ],
    ],
    [
      "b",
      "a",
      [
        [200, 50],
        [100, 50],
      ],
    ],
    [
      "b",
      "c",
      [
        [250, 100],
        [250, 200],
      ],
    ],
    [
      "a",
      "c",
      [
        [100, 50],
        [150, 50],
        [150, 250],
        [200, 250],
      ],
    ],
  ])("goes from %s to %s", (from, to, points) => {
    expect(arrowPoints({ from, to }, items)).toEqual(points);
  });

  it("fails on an item that is not there", () => {
    expect(() => arrowPoints({ from: "a", to: "z" }, items)).toThrow('"z"');
  });
});

describe("the shape of the board on the page", () => {
  it("is 16 by 10 for a wide section", () => {
    expect(pageAspect({ width: 1980, height: 1000 })).toBe(16 / 10);
  });

  it("is taller for a narrow section, which then fills the width", () => {
    const frame = { x: 0, y: 0, width: 1420, height: 1000 };
    const width = 1132;
    const height = width / pageAspect(frame);
    expect(height).toBeGreaterThan(width / 1.6);
    const { scale } = pageCamera({ width, height }, frame);
    expect(frame.width * scale).toBeCloseTo(width - 44);
  });
});
