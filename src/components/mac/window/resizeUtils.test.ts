import { describe, expect, it } from "vitest";
import {
  MENU_BAR_HEIGHT,
  computeResizedWindow,
  getMaximizedWindowBounds,
  getWindowBoundsTarget,
} from "./resizeUtils";

describe("getMaximizedWindowBounds", () => {
  it("fills everything below the menu bar, behind the dock", () => {
    expect(getMaximizedWindowBounds(1200, 800)).toEqual({
      x: 0,
      y: MENU_BAR_HEIGHT,
      width: 1200,
      height: 800 - MENU_BAR_HEIGHT,
    });
  });
});

describe("getWindowBoundsTarget", () => {
  it("uses maximized bounds when window is maximized", () => {
    const target = getWindowBoundsTarget({
      x: 10,
      y: 10,
      width: 400,
      height: 300,
      isMaximized: true,
    });
    expect(target).toMatchObject({
      x: 0,
      y: MENU_BAR_HEIGHT,
      radius: 0,
    });
  });

  it("uses pre-maximize bounds during restore animation", () => {
    const target = getWindowBoundsTarget({
      x: 0,
      y: MENU_BAR_HEIGHT,
      width: 1200,
      height: 700,
      isMaximized: false,
      preMaximizeBounds: { x: 120, y: 93, width: 520, height: 420 },
    });
    expect(target).toEqual({
      x: 120,
      y: 93,
      width: 520,
      height: 420,
      radius: 12,
    });
  });
});

describe("computeResizedWindow", () => {
  const start = { x: 100, y: 100, width: 400, height: 300 };

  it("stops at the bottom of the screen", () => {
    const result = computeResizedWindow({
      direction: "se",
      start,
      dx: 0,
      dy: 10_000,
      viewportWidth: 1200,
      viewportHeight: 800,
    });
    expect(result.height).toBe(800 - start.y);
  });
});
