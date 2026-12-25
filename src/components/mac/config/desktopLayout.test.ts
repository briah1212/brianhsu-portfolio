import { describe, expect, it } from "vitest";
import { DOCK_AREA } from "@/components/mac/window/resizeUtils";
import {
  DESKTOP_FOLDER_LAYOUT,
  clampStoredPositions,
  getDefaultDesktopIconPositions,
  getDefaultFolderPositions,
} from "./desktopLayout";

const wide = (height: number) => ({ width: 1440, height });
const allYs = (viewport: { width: number; height: number }) => [
  ...Object.values(getDefaultFolderPositions(viewport)),
  ...Object.values(getDefaultDesktopIconPositions(viewport)),
].map((p) => p.y);

describe("default desktop column", () => {
  it("keeps the hand-tuned positions when the viewport is tall enough", () => {
    expect(getDefaultFolderPositions(wide(1080))).toEqual(getDefaultFolderPositions());
    expect(getDefaultDesktopIconPositions(wide(1080))).toEqual(getDefaultDesktopIconPositions());
  });

  it.each([700, 768])("fits every icon above the dock at %ipx tall", (vh) => {
    const maxY = vh - DESKTOP_FOLDER_LAYOUT.itemHeight - DOCK_AREA;
    expect(Math.max(...allYs(wide(vh)))).toBeLessThanOrEqual(maxY);
  });

  it("runs down beside the dock before labels touch the next icon", () => {
    const ys = [
      ...Object.values(getDefaultFolderPositions(wide(650))),
      getDefaultDesktopIconPositions(wide(650)).trash,
      getDefaultDesktopIconPositions(wide(650)).calculator,
    ].map((p) => p.y);
    const gaps = ys.slice(1).map((y, index) => y - ys[index]);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(74);
    expect(ys[ys.length - 1]).toBeLessThanOrEqual(
      650 - DESKTOP_FOLDER_LAYOUT.itemHeight,
    );
  });

  it("stays above the dock where the dock is under the column", () => {
    const viewport = { width: 800, height: 650 };
    expect(Math.max(...allYs(viewport))).toBeLessThanOrEqual(
      650 - DESKTOP_FOLDER_LAYOUT.itemHeight - DOCK_AREA,
    );
  });

  it("keeps the column order when compressing", () => {
    const folders = getDefaultFolderPositions(wide(700));
    expect(folders.academics.y).toBeLessThan(folders.work.y);
    expect(folders.personal.y).toBeLessThan(getDefaultDesktopIconPositions(wide(700)).trash.y);
  });
});

describe("clampStoredPositions", () => {
  it("pulls saved positions back onto a smaller screen and drops bad entries", () => {
    const clamped = clampStoredPositions(
      { work: { x: 1800, y: 1000 }, research: { x: "a" as unknown as number, y: 2 } },
      1024,
      700
    );
    expect(clamped.work).toEqual({
      x: 1024 - DESKTOP_FOLDER_LAYOUT.itemWidth,
      y: 700 - DESKTOP_FOLDER_LAYOUT.itemHeight,
    });
    expect(clamped).not.toHaveProperty("research");
  });
});
