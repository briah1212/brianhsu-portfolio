import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { StockWidget } from "./StockWidget";

const findScript = () => document.querySelector('script[src*="tradingview"]');
const settle = () => act(() => vi.advanceTimersByTimeAsync(3000));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// In this order: a chart that failed is tried again, one that loaded stays.
it("hides when the chart does not load, and tries again next time", async () => {
  const { container, unmount } = render(<StockWidget />);
  expect(screen.getByText("Anthropic")).toBeVisible();
  expect(findScript()).toBeNull();

  await settle();
  await act(async () => {
    fireEvent.error(findScript()!);
  });
  expect(container).toBeEmptyDOMElement();
  expect(findScript()).toBeNull();

  unmount();
  render(<StockWidget />);
  await settle();
  expect(findScript()).not.toBeNull();
});

it("shows the chart once it has loaded", async () => {
  const { container } = render(<StockWidget />);
  await settle();
  await act(async () => {
    fireEvent.load(findScript()!);
  });
  expect(container.querySelector("tv-mini-chart")).toHaveAttribute(
    "symbol",
    "NASDAQ:ANT",
  );
});
