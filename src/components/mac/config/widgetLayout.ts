import type { Size } from "@/types";

/** Below this the screen is all windows and no widgets. */
export const WIDGETS_MIN_WIDTH = 900;
/** What the widgets take up on the right, margin included. */
export const WIDGETS_SPACE = 352;

const FULL_HEIGHT = 604;
const ROWS = 4;
const ROW_STEP = 154;
const SMALLEST_SCALE = 0.78;

/**
 * How many of the four rows fit between the menu bar and the chat button.
 * All four shrink together first. When that gets too small to read, rows drop
 * from the bottom at full size.
 */
export function fitWidgets({ width, height }: Size): {
  rows: number;
  scale: number;
} {
  if (width < WIDGETS_MIN_WIDTH) return { rows: 0, scale: 1 };
  const scale = Math.min(1, (height - 142) / FULL_HEIGHT);
  if (scale >= SMALLEST_SCALE) return { rows: ROWS, scale };
  const rows = Math.floor((height - 128) / ROW_STEP);
  return { rows: Math.max(0, Math.min(ROWS - 1, rows)), scale: 1 };
}
