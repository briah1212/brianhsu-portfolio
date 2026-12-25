import { describe, expect, it } from "vitest";
import { fitWidgets } from "./widgetLayout";

describe("fitWidgets", () => {
  it("shows all four rows at full size on a laptop screen", () => {
    expect(fitWidgets({ width: 1470, height: 746 })).toEqual({
      rows: 4,
      scale: 1,
    });
  });

  it("shrinks them together first", () => {
    const { rows, scale } = fitWidgets({ width: 1280, height: 680 });
    expect(rows).toBe(4);
    expect(scale).toBeCloseTo(538 / 604);
  });

  it("then drops rows from the bottom, at full size", () => {
    expect(fitWidgets({ width: 1280, height: 600 })).toEqual({
      rows: 3,
      scale: 1,
    });
    expect(fitWidgets({ width: 1280, height: 300 })).toEqual({
      rows: 1,
      scale: 1,
    });
  });

  it("shows none on a narrow or very short screen", () => {
    expect(fitWidgets({ width: 899, height: 900 }).rows).toBe(0);
    expect(fitWidgets({ width: 1280, height: 120 }).rows).toBe(0);
  });
});
