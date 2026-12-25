import { describe, expect, it } from "vitest";
import parts from "./parts.json";
import { refit } from "./pictures";

const SMALL = { width: 1280, height: 800 };
const LARGE = { width: 1480, height: 900 };
const at = (name: string) =>
  refit(
    { name, x: 100, y: 100, width: 50, height: 50, contents: [] },
    SMALL,
    LARGE,
  );

describe("the desktop on the laptop, in a window of another size", () => {
  it("keeps every part by its own side", () => {
    expect(at("item-work")).toMatchObject({ x: 100, y: 100 });
    expect(at("weather")).toMatchObject({ x: 300, y: 100 });
    expect(at("chat")).toMatchObject({ x: 300, y: 200 });
    expect(at("exit")).toMatchObject({ x: 100, y: 200 });
    expect(at("dock")).toMatchObject({ x: 200, y: 200 });
    expect(at("window-home")).toMatchObject({ x: 200, y: 150 });
    expect(at("menu-bar")).toMatchObject({ x: 100, width: LARGE.width });
  });

  it("has a picture of the same parts in both themes", () => {
    const names = Object.keys(parts.dark).toSorted();
    expect(Object.keys(parts.light).toSorted()).toEqual(names);
    expect(names).toContain("window-home");
    expect(names).toContain("dock");
  });
});
