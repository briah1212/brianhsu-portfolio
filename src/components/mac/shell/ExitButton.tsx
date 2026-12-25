import Link from "next/link";
import { useSyncExternalStore } from "react";

const WIDTH = 88;
/** Shorter than this, the desktop's icons run down beside the dock. */
const SHORT_HEIGHT = 730;
/** The dock grows a little under the pointer. */
const GAP = 44;

/** On a narrow screen there is no room beside the dock, only above it. */
function hasRoomBeside(dockWidth: number): boolean {
  const { innerWidth, innerHeight } = globalThis;
  const left = innerHeight <= SHORT_HEIGHT ? 112 : 24;
  return (innerWidth - dockWidth) / 2 - left - GAP >= WIDTH;
}

function onResize(callback: () => void) {
  globalThis.addEventListener("resize", callback);
  return () => globalThis.removeEventListener("resize", callback);
}

/**
 * The way back to the website, in the corner across from the chat, and the same
 * as Log Out in the menu bar. Part of the dock, so it comes and goes with it,
 * and makes room as the dock grows.
 */
export function ExitButton({
  dockWidth,
  isShown,
}: {
  dockWidth: number;
  isShown: boolean;
}) {
  const isBeside = useSyncExternalStore(
    onResize,
    () => hasRoomBeside(dockWidth),
    () => true,
  );

  return (
    <Link
      href="/"
      // Another page load, so what this fetches would go unused.
      prefetch={false}
      inert={!isShown}
      data-part="exit"
      className={`exit-button ${isBeside ? "" : "exit-button-raised"} ${isShown ? "" : "opacity-0"}`}
    >
      Log Out
    </Link>
  );
}
