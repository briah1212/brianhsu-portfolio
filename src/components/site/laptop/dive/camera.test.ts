import { describe, expect, it } from "vitest";
import {
  cameraAt,
  LANDS_AT,
  onScreen,
  progressAt,
  roomColorAt,
} from "./camera";

const LAPTOP = { x: 620, y: 80, width: 640, height: 514 };
const VIEW = { width: 1440, height: 900 };

describe("the way into the laptop", () => {
  it("starts exactly where the page shows the laptop", () => {
    const { project, shrink } = cameraAt(progressAt(0), LAPTOP, VIEW);
    expect(shrink).toBeCloseTo(1);
    // The screen's corners in the picture, as they were rendered.
    const [x, y] = project(onScreen(0, 0));
    expect(x).toBeGreaterThan(LAPTOP.x);
    expect(x).toBeLessThan(LAPTOP.x + LAPTOP.width);
    expect(y).toBeGreaterThan(LAPTOP.y);
    expect(y).toBeLessThan(LAPTOP.y + LAPTOP.height / 2);
  });

  it("only ever gets closer", () => {
    let last = -1;
    for (let seconds = 0; seconds <= 2.2; seconds += 0.02) {
      const progress = progressAt(seconds);
      expect(progress).toBeGreaterThanOrEqual(last);
      last = progress;
    }
    expect(last).toBe(1);
  });

  it.each([
    [1440, 900],
    [1024, 1366],
    [2560, 1080],
    [900, 600],
  ])("ends with the screen covering a window of %i by %i", (width, height) => {
    const view = { width, height };
    const end = cameraAt(progressAt(LANDS_AT + 0.1), LAPTOP, view);
    expect(end.isInside).toBe(true);
    expect(end.aim[0]).toBeCloseTo(width / 2);
    expect(end.aim[1]).toBeCloseTo(height / 2);
    // One pixel of the screen is one pixel of the window.
    const [x] = end.project(onScreen(100 / end.size, 0));
    expect(x).toBeCloseTo(width / 2 + 100);
  });

  it("knows which part of the window the laptop is in", () => {
    const { bounds } = cameraAt(0, LAPTOP, VIEW);
    expect(bounds!.x).toBeLessThan(LAPTOP.x + 10);
    expect(bounds!.y).toBeLessThan(LAPTOP.y + 20);
    expect(bounds!.x + bounds!.width).toBeGreaterThan(
      LAPTOP.x + LAPTOP.width - 10,
    );
    expect(bounds!.width).toBeLessThan(VIEW.width * 0.6);
    // Up close part of it is behind the camera, so it can be anywhere.
    expect(cameraAt(1, LAPTOP, VIEW).bounds).toBeNull();
  });

  it("dims the room from Home's own color", () => {
    expect(roomColorAt(0)).toEqual([228, 237, 243]);
    expect(roomColorAt(9)).toEqual([7, 9, 24]);
    // At night it starts dark, or it would flash.
    expect(roomColorAt(0, true)).toEqual([11, 16, 38]);
    expect(roomColorAt(9, true)).toEqual([7, 9, 24]);
  });
});
