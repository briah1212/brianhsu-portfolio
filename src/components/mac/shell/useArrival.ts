import { useEffect, useState, useSyncExternalStore } from "react";
import {
  hasArrived,
  isDesktopShown,
  rememberMac,
  type MacPart,
} from "@/lib/macArrival";
import { readContents } from "./readContents";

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

function findParts(): MacPart[] {
  return [...document.querySelectorAll<HTMLElement>("[data-part]")]
    .map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const name = element.dataset.part ?? "";
      const layer = LAYERS.findIndex((start) => name.startsWith(start));
      const depth = Number(element.style.zIndex) || 0;
      const contents = readContents(element);
      return { part: { name, x, y, width, height, contents }, layer, depth };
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

/** These start in the same place every time, wherever they are now. */
const startsOver = ({ name }: MacPart) => /^(window-|dock|exit)/.test(name);

/** Tells Home what the desktop looks like when it starts, for its laptop. */
export function useRememberMac(isReady: boolean): void {
  useEffect(() => {
    if (!isReady) return;
    let started: MacPart[] = [];
    const remember = () => {
      const { innerWidth: width, innerHeight: height } = window;
      const now = findParts().filter((part) => !startsOver(part));
      const back = now.filter(({ name }) => !/^(chat|menu-bar)/.test(name));
      const front = now.filter((part) => !back.includes(part));
      const parts = [...back, ...started, ...front];
      rememberMac({ width, height, parts });
    };
    const timer = setTimeout(() => {
      started = findParts().filter(startsOver);
      remember();
    }, SETTLES_AFTER_MS);
    // By then icons were dragged, and the widgets have the latest.
    const onLeave = () => {
      if (started.length > 0) remember();
    };
    window.addEventListener("pagehide", onLeave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [isReady]);
}
