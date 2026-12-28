import { describe, expect, it } from "vitest";
import { swingAt } from "./builder";
import { edgeAt, isOnLid } from "./lid";
import { buildCity, SKYLINE_HEIGHT } from "./skyline";
import { footBelow, LEG, strideAt } from "./stride";

/** The boxes in a path that has nothing else. */
const boxesIn = (path: string) =>
  [...path.matchAll(/M([-\d.]+) ([-\d.]+)h([-\d.]+)v([-\d.]+)/g)].map(
    ([, x, y, width, height]) => ({
      x: Number(x),
      y: Number(y),
      width: Number(width),
      height: Number(height),
    }),
  );

describe("the skyline", () => {
  /** A dip in the middle, where something is in the way. */
  const roomAt = (x: number) => (x > 500 && x < 800 ? 60 : 280);

  it("is the same city every time", () => {
    expect(buildCity(1440, roomAt)).toEqual(buildCity(1440, roomAt));
  });

  it("reaches both sides, and stays out from behind the page", () => {
    for (const { walls } of buildCity(1440, roomAt)) {
      const buildings = boxesIn(walls);
      expect(Math.min(...buildings.map(({ x }) => x))).toBeLessThan(0);
      expect(
        Math.max(...buildings.map(({ x, width }) => x + width)),
      ).toBeGreaterThan(1400);
      for (const { x, y, width } of buildings) {
        const room = Math.min(roomAt(x), roomAt(x + width));
        // What stands on a roof can be 8 taller.
        expect(SKYLINE_HEIGHT - y).toBeLessThanOrEqual(room + 8);
      }
    }
  });

  it("lights some of its windows, never the ones far away", () => {
    const [far, middle, near] = buildCity(1440, roomAt);
    expect(far.windows + far.lit.join("")).toBe("");
    for (const { windows, lit } of [middle, near]) {
      const all = boxesIn(windows).length;
      const on = boxesIn(lit.join("")).length;
      expect(on).toBeGreaterThan(all * 0.15);
      expect(on).toBeLessThan(all * 0.65);
    }
  });
});

describe("the loops", () => {
  it("has no seam between two blows of the hammer", () => {
    expect(swingAt(0)).toBeCloseTo(swingAt(1), 5);
    for (let part = 0; part < 1; part += 0.005) {
      expect(Math.abs(swingAt(part + 0.005) - swingAt(part))).toBeLessThan(
        0.06,
      );
    }
  });

  it("has no seam between two strides", () => {
    expect(strideAt(3)).toEqual(strideAt(0));
    expect(strideAt(0.9999).thigh).toBeCloseTo(strideAt(0).thigh, 0);
    expect(strideAt(-0.25)).toEqual(strideAt(0.75));
  });

  it("puts a straight leg at its full length", () => {
    expect(footBelow(0, 0)).toBe(LEG);
    expect(footBelow(40, 60)).toBeLessThan(LEG);
  });
});

describe("the lid", () => {
  it("has its corner where the two edges meet", () => {
    const top = edgeAt("top", 0.596);
    const right = edgeAt("right", top.y);
    expect(right.x).toBeCloseTo(top.x, 2);
  });

  it("tells the screen from the wall behind it", () => {
    expect(isOnLid(0.3, 0.3)).toBe(true);
    expect(isOnLid(0.3, 0.01)).toBe(false);
    expect(isOnLid(0.8, 0.2)).toBe(false);
  });
});
