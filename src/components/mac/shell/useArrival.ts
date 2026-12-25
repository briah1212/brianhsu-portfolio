import { useEffect, useState, useSyncExternalStore } from "react";
import {
  hasArrived,
  isDesktopShown,
  rememberMac,
  type MacPart,
} from "@/lib/macArrival";

/** Everything has slid or opened into place by then. */
const SETTLES_AFTER_MS = 1500;

const neverChanges = () => () => {};

/** From back to front, by how the names of the parts start. */
const LAYERS = [
  "item-",
  "weather",
  "calendar",
  "photos",
  "markets",
  "word",
  "window-",
  "dock",
  "exit",
  "chat",
  "menu-bar",
];

function findParts(selector = "[data-part]"): MacPart[] {
  return [...document.querySelectorAll<HTMLElement>(selector)]
    .map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const name = element.dataset.part ?? "";
      const layer = LAYERS.findIndex((start) => name.startsWith(start));
      const depth = Number(element.style.zIndex) || 0;
      return { part: { name, x, y, width, height }, layer, depth };
    })
    .toSorted((a, b) => a.layer - b.layer || a.depth - b.depth)
    .map(({ part }) => part);
}

/**
 * Whether someone came in through the laptop on Home: `hasArrived` skips the
 * boot screen, and `isWaking` lets the desktop slide into place around them.
 */
export function useArrival() {
  const isHere = useSyncExternalStore(neverChanges, hasArrived, () => false);
  const [isSettled, setIsSettled] = useState(false);

  useEffect(() => {
    if (!isHere) return;
    const timer = setTimeout(() => {
      setIsSettled(true);
      // Windows opened from now on open like any other.
      const { dataset, style } = document.documentElement;
      delete dataset.desktop;
      style.removeProperty("--arrival-desktop");
    }, SETTLES_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isHere]);

  return {
    hasArrived: isHere,
    isWaking: isHere && !isSettled && !isDesktopShown(),
  };
}

/** Tells Home what the desktop looks like when it starts, for its laptop. */
export function useRememberMac(isReady: boolean): void {
  useEffect(() => {
    if (!isReady) return;
    let parts: MacPart[] = [];
    const { innerWidth: width, innerHeight: height } = window;
    const remember = () => rememberMac({ width, height, parts });
    const timer = setTimeout(() => {
      parts = findParts();
      remember();
    }, SETTLES_AFTER_MS);
    // The icons stay where someone drags them.
    const onLeave = () => {
      if (parts.length === 0) return;
      const items = findParts('[data-part^="item-"]');
      parts = [...items, ...parts.filter((p) => !p.name.startsWith("item-"))];
      remember();
    };
    window.addEventListener("pagehide", onLeave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [isReady]);
}
