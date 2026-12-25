import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as profile from "./profile";
import { BOARDS } from "./boards";
import { VIEWERS } from "./viewers";
import { getShareImage } from "@/lib/siteMetadata";
import {
  FEATURED_PROJECTS,
  getNeighbors,
  getProject,
  PROJECTS,
} from "./projects";

describe("project content", () => {
  it("has no repeated slug", () => {
    const slugs = PROJECTS.map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(PROJECTS.map((project) => [project.slug, project] as const))(
    "%s is complete",
    (slug, project) => {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      const text = [
        project.title,
        project.year,
        project.summary,
        ...project.tags,
        ...Object.values(project.facts),
        ...[...project.sections, ...(project.parts ?? [])].flatMap((s) => [
          s.title,
          s.body,
        ]),
        project.cover.alt,
      ];
      for (const value of text) expect(value.trim()).not.toBe("");
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.sections.length).toBeGreaterThanOrEqual(2);
      expect(project.sections.length).toBeLessThanOrEqual(4);
      expect(project.cover.src).toMatch(new RegExp(`^/projects/${slug}/`));
      expect(existsSync(path.join("public", project.cover.src))).toBe(true);
      expect(BOARDS[slug]).toBeDefined();
      // Made by "npm run share-images".
      expect(existsSync(path.join("public", getShareImage(slug)))).toBe(true);
    },
  );

  it("gives each project on the Mac a name and note file of its own", () => {
    const entries = PROJECTS.flatMap(({ mac }) => mac ?? []);
    const ids = entries.map(({ id }) => id);
    const files = entries.flatMap((entry) =>
      "note" in entry ? entry.note.file : [],
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(files).size).toBe(files.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+$/);
  });

  it("links each project to the ones around it, and wraps at the ends", () => {
    const first = PROJECTS[0];
    const last = PROJECTS[PROJECTS.length - 1];
    expect(getNeighbors(first.slug)).toEqual({
      previous: last,
      next: PROJECTS[1],
    });
    expect(getNeighbors(last.slug).next).toBe(first);
    expect(getProject("nope")).toBeUndefined();
    expect(FEATURED_PROJECTS).toHaveLength(3);
  });
});

describe("the Mac's viewers", () => {
  it.each(Object.values(VIEWERS).flat())("shows $alt", (slide) => {
    expect(slide.caption.trim()).not.toBe("");
    if ("src" in slide) {
      expect(existsSync(path.join("public", slide.src))).toBe(true);
    }
  });
});

describe("copy", () => {
  // Draft notes and long dashes must never reach the site.
  it("has no placeholders or em dashes", () => {
    const all = JSON.stringify([PROJECTS, profile, BOARDS, VIEWERS]);
    // Docket really is about a file called TODO.md.
    expect(all).not.toMatch(/\[[A-Z]{3,}|—|TODO(?!\.md)/);
  });
});
