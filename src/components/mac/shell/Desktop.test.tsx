import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNotificationStore } from "@/store/notificationStore";
import { useWindowStore } from "@/store/windowStore";
import { Desktop } from "./Desktop";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

vi.mock("animejs", () => ({
  createTimeline: () => ({
    add: vi.fn().mockReturnThis(),
    call(callback: () => void) {
      callback();
      return this;
    },
    pause: vi.fn(),
    revert: vi.fn(),
  }),
  scrambleText: ({ text }: { text?: string }) => text ?? "",
}));

const WIDGET_DATA = {
  weather: { sky: "rain", isDay: false, now: 50, high: 59, low: 41 },
  markets: {
    date: "2026-12-24",
    quotes: [
      {
        name: "Crude oil",
        label: "WTI, per barrel",
        unit: "dollars",
        close: 101,
        previousClose: 100,
        history: [99, 100, 101],
      },
    ],
  },
};

const answerWith = (data: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(Response.json(data))),
  );

const getWindow = (name: string) =>
  screen.findByRole("region", { name: `${name} window` });

async function renderReadyDesktop() {
  render(<Desktop onLoaded={() => {}} />);
  await getWindow("About");
  return getWindow("Home");
}

/** Desktop folders open on a double click, or Enter. */
const openFolder = (name: string) =>
  fireEvent.keyDown(screen.getByRole("button", { name }), { key: "Enter" });

describe("Desktop", () => {
  beforeEach(() => {
    localStorage.clear();
    useWindowStore.setState(useWindowStore.getInitialState(), true);
    useNotificationStore.setState({ current: null });
    window.innerWidth = 1470;
    window.innerHeight = 746;
    answerWith(WIDGET_DATA);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    push.mockClear();
  });

  it("starts with Home and About open and says where to look", async () => {
    const home = await renderReadyDesktop();

    expect(within(home).getByRole("heading")).toHaveTextContent(
      "Hi, I'm Brian Hsu",
    );
    expect(
      await screen.findByText("Take a look around", {}, { timeout: 2000 }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(home).getByRole("button", { name: "Open Projects" }),
    );
    await getWindow("Projects");
    expect(screen.queryByText("Take a look around")).not.toBeInTheDocument();
  });

  it("opens a class from its folder, its note in Code, and goes back", async () => {
    await renderReadyDesktop();
    openFolder("Academics");

    const folder = await getWindow("Academics");
    fireEvent.click(
      await within(folder).findByRole("button", {
        name: "EECS 482 Operating Systems",
      }),
    );
    const classFolder = await getWindow("EECS 482 Operating Systems");
    expect(within(classFolder).getByText("1 item")).toBeInTheDocument();

    fireEvent.click(
      within(classFolder).getByRole("button", { name: "operating-systems.md" }),
    );
    const code = await getWindow("Code");
    expect(
      await within(code).findByDisplayValue(/Building the parts of an operating system/),
    ).toBeInTheDocument();

    fireEvent.click(
      within(classFolder).getByRole("button", { name: "Academics" }),
    );
    expect(await getWindow("Academics")).toBeInTheDocument();
  });

  it("says so when a folder is empty", async () => {
    await renderReadyDesktop();
    openFolder("Work");
    const folder = await getWindow("Work");
    expect(
      await within(folder).findByText("This folder is empty."),
    ).toBeInTheDocument();
  });

  it("keeps what is in a window while it is minimized", async () => {
    const home = await renderReadyDesktop();
    fireEvent.click(within(home).getByRole("button", { name: "Minimize Home" }));

    await waitFor(() => expect(home).not.toBeVisible());
    expect(home).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Home" }));
    await waitFor(() => expect(home).toBeVisible());
  });

  it("logs out to the website", async () => {
    await renderReadyDesktop();
    fireEvent.click(screen.getByRole("button", { name: "Brian Hsu" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Log Out" }));
    expect(push).toHaveBeenCalledWith("/");
  });

  describe("widgets", () => {
    it("shows the weather and the markets, and switches units", async () => {
      await renderReadyDesktop();
      const weather = await screen.findByRole("button", { name: /^Weather/ });
      expect(weather).toHaveTextContent("50°");
      fireEvent.click(weather);
      expect(weather).toHaveTextContent("10°");

      const markets = screen.getByRole("button", { name: /Crude oil/ });
      expect(markets).toHaveTextContent("$101.00");
      expect(markets).toHaveTextContent("+1.00%");
      expect(markets).toHaveTextContent("As of Dec 24");
    });

    it("hides a widget whose source failed", async () => {
      answerWith({ weather: null, markets: null });
      await renderReadyDesktop();
      expect(screen.getByRole("region", { name: "Word of the day" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /^Weather/ })).toBeNull();
      expect(screen.queryByText(/At close/)).toBeNull();
    });
  });
});
