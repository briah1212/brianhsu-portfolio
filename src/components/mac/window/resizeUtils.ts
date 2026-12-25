export type ResizeDirection = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export const RESIZE_EDGE = 8;
export const RESIZE_CORNER = 12;

export const MIN_WINDOW_WIDTH = 320;
export const MIN_WINDOW_HEIGHT = 240;
export const MENU_BAR_HEIGHT = 28;
/** What the dock covers. Icons and new windows stay out of it. */
export const DOCK_AREA = 90;

/** Everything below the menu bar. The dock slides over it. */
export function getMaximizedWindowBounds(
  viewportWidth = globalThis.innerWidth,
  viewportHeight = globalThis.innerHeight,
): ResizeRect {
  return {
    x: 0,
    y: MENU_BAR_HEIGHT,
    width: viewportWidth,
    height: viewportHeight - MENU_BAR_HEIGHT,
  };
}

interface BoundsTargetInput {
  x: number;
  y: number;
  width: number;
  height: number;
  isMaximized: boolean;
  preMaximizeBounds?: { x: number; y: number; width: number; height: number };
}

/** Visual target for window bounds — keeps maximized store size during restore animation. */
export function getWindowBoundsTarget(
  win: BoundsTargetInput,
): ResizeRect & { radius: number } {
  if (win.isMaximized) {
    return { ...getMaximizedWindowBounds(), radius: 0 };
  }
  if (win.preMaximizeBounds) {
    return { ...win.preMaximizeBounds, radius: 12 };
  }
  return { x: win.x, y: win.y, width: win.width, height: win.height, radius: 12 };
}

export const RESIZE_CURSORS: Record<ResizeDirection, string> = {
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
  ne: "nesw-resize",
  nw: "nwse-resize",
  se: "nwse-resize",
  sw: "nesw-resize",
};

export interface ResizeRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ComputeResizeInput {
  direction: ResizeDirection;
  start: ResizeRect;
  dx: number;
  dy: number;
  viewportWidth: number;
  viewportHeight: number;
}

export function computeResizedWindow({
  direction,
  start,
  dx,
  dy,
  viewportWidth,
  viewportHeight,
}: ComputeResizeInput): ResizeRect {
  let x = start.x;
  let y = start.y;
  let width = start.width;
  let height = start.height;

  const affectsX = direction.includes("w");
  const affectsY = direction.includes("n");
  const affectsW = direction.includes("e") || direction.includes("w");
  const affectsH = direction.includes("s") || direction.includes("n");

  if (direction.includes("e")) {
    width = start.width + dx;
  }
  if (direction.includes("w")) {
    width = start.width - dx;
    x = start.x + dx;
  }
  if (direction.includes("s")) {
    height = start.height + dy;
  }
  if (direction.includes("n")) {
    height = start.height - dy;
    y = start.y + dy;
  }

  if (affectsW && width < MIN_WINDOW_WIDTH) {
    if (affectsX) {
      x = start.x + start.width - MIN_WINDOW_WIDTH;
    }
    width = MIN_WINDOW_WIDTH;
  }

  if (affectsH && height < MIN_WINDOW_HEIGHT) {
    if (affectsY) {
      y = start.y + start.height - MIN_WINDOW_HEIGHT;
    }
    height = MIN_WINDOW_HEIGHT;
  }

  if (affectsX && x < 0) {
    width += x;
    x = 0;
    width = Math.max(MIN_WINDOW_WIDTH, width);
  }

  if (affectsY && y < MENU_BAR_HEIGHT) {
    height += y - MENU_BAR_HEIGHT;
    y = MENU_BAR_HEIGHT;
    height = Math.max(MIN_WINDOW_HEIGHT, height);
  }

  const maxWidth = viewportWidth - x;
  const maxHeight = viewportHeight - y;

  if (affectsW) {
    width = Math.min(width, maxWidth);
    if (affectsX) {
      x = Math.max(0, start.x + start.width - width);
    }
  }

  if (affectsH) {
    height = Math.min(height, maxHeight);
    if (affectsY) {
      y = Math.max(MENU_BAR_HEIGHT, start.y + start.height - height);
    }
  }

  return { x, y, width, height };
}
