import { beforeEach, describe, expect, it } from "vitest";
import { useWindowStore } from "./windowStore";

const store = () => useWindowStore.getState();
const active = () =>
  store().windows.find(({ id }) => id === store().activeWindowId);
const find = (title: string) =>
  store().windows.find((w) => (w.root ?? w.appId) === title)!;

beforeEach(() => store().closeAllWindows());

describe("opening", () => {
  it("gives every folder its own window, and an app only one", () => {
    store().openApp("projects");
    store().openApp("projects", { route: "academics" });
    store().openApp("projects", { route: "academics" });
    store().openApp("contact");
    store().openApp("contact");
    expect(store().windows).toHaveLength(3);
  });

  it("goes back to the folder it is asked for", () => {
    store().openApp("projects", { route: "academics" });
    store().navigateInWindow(find("academics").id, "eecs482");
    store().openApp("projects", { route: "academics" });
    expect(find("academics").route).toBe("academics");
  });

  it("brings a minimized folder back from the dock, and only from there", () => {
    store().openApp("projects", { route: "work" });
    store().minimizeWindow(find("work").id);
    store().openApp("projects", { origin: { x: 0, y: 0 } });
    expect(active()?.root).toBe("work");

    store().minimizeWindow(find("work").id);
    store().openApp("projects");
    expect(active()?.root).toBeUndefined();
    expect(find("work").isMinimized).toBe(true);
  });
});

describe("closing", () => {
  it("activates the window that is now in front, never a minimized one", () => {
    store().openApp("contact");
    store().openApp("trash");
    store().focusWindow(find("contact").id);
    store().openApp("calculator");
    store().minimizeWindow(find("calculator").id);
    store().openApp("terminal");
    store().closeWindow(find("terminal").id);
    expect(active()?.appId).toBe("contact");
  });
});
