import Link from "next/link";
import { useSyncExternalStore } from "react";

const FULL_WIDTH = 194;
const SMALL_WIDTH = 76;
/** Shorter than this, the desktop's icons run down beside the dock. */
const SHORT_HEIGHT = 730;
/** The dock grows a little under the pointer. */
const GAP = 44;

type Layout = "full" | "small" | "raised";

function getLayout(dockWidth: number): Layout {
  const { innerWidth, innerHeight } = globalThis;
  const left = innerHeight <= SHORT_HEIGHT ? 112 : 24;
  const room = (innerWidth - dockWidth) / 2 - left - GAP;
  if (room >= FULL_WIDTH) return "full";
  return room >= SMALL_WIDTH ? "small" : "raised";
}

function onResize(callback: () => void) {
  globalThis.addEventListener("resize", callback);
  return () => globalThis.removeEventListener("resize", callback);
}

/**
 * The way back to the website, in the corner across from the chat. It wears
 * the laptop people came in through. Part of the dock, so it comes and goes
 * with it, and makes room as the dock grows.
 */
export function ExitButton({
  dockWidth,
  isShown,
}: {
  dockWidth: number;
  isShown: boolean;
}) {
  const layout = useSyncExternalStore(
    onResize,
    () => getLayout(dockWidth),
    () => "full" as const,
  );

  return (
    <Link
      href="/"
      // Another page load, so what this fetches would go unused.
      prefetch={false}
      inert={!isShown}
      className={`exit-button exit-button-${layout} ${isShown ? "" : "opacity-0"}`}
    >
      <img src="/mac/laptop.webp" alt="" width={180} height={144} />
      <span className={layout === "full" ? "" : "sr-only"}>
        Back to website
      </span>
    </Link>
  );
}
