"use client";

import { useEffect } from "react";

/** Moves what is on Home, once the page is there. Without it, nothing moves. */
export function HomeLife() {
  useEffect(() => {
    let isGone = false;
    let stop: (() => void) | undefined;
    // It only decorates the page, so the page works without it.
    void import("./life").then(
      ({ startHome }) => {
        if (!isGone) stop = startHome();
      },
      () => {},
    );
    return () => {
      isGone = true;
      stop?.();
    };
  }, []);
  return null;
}
