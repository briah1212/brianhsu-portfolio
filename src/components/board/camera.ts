import type { Rect } from "./layout";

// The camera math, kept apart from the page so it can be tested. The camera
// looks at one point of the board (x, y) at a scale. The offset moves that
// point away from the middle of the screen, to make room for the controls.

export interface Camera {
  x: number;
  y: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface Size {
  width: number;
  height: number;
}

const MIN_SCALE = 0.08;
export const MAX_SCALE = 2.5;
/** Wide enough for the section list and the small map on the left. */
const WIDE = 900;
/** On a phone a section opens at a size you can read, not to fit. */
const PHONE_SCALE = 0.52;

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

const clampScale = (scale: number) => clamp(scale, MIN_SCALE, MAX_SCALE);

export function clampCamera(camera: Camera, bounds: Rect): Camera {
  return {
    ...camera,
    scale: clampScale(camera.scale),
    x: clamp(camera.x, bounds.x, bounds.x + bounds.width),
    y: clamp(camera.y, bounds.y, bounds.y + bounds.height),
  };
}

/** The part of the full screen that the controls leave free. */
export function freeArea({ width, height }: Size) {
  const left = width >= WIDE ? 256 : 12;
  const right = 16;
  const top = 80;
  const bottom = 88;
  return {
    offsetX: (left - right) / 2,
    offsetY: (top - bottom) / 2,
    width: width - left - right,
    height: height - top - bottom,
  };
}

/** Full screen: fits an area between the controls. */
export function fitCamera(screen: Size, area: Rect): Camera {
  const free = freeArea(screen);
  return {
    x: area.x + area.width / 2,
    y: area.y + area.height / 2,
    scale: Math.min(free.width / area.width, free.height / area.height, 1.1),
    offsetX: free.offsetX,
    offsetY: free.offsetY,
  };
}

/** Full screen: goes to one section, from its top left corner on a phone. */
export function sectionCamera(screen: Size, area: Rect): Camera {
  const camera = fitCamera(screen, area);
  if (screen.width >= WIDE || camera.scale >= 0.43) return camera;
  const free = freeArea(screen);
  return {
    ...camera,
    scale: PHONE_SCALE,
    x: Math.min(camera.x, area.x + free.width / PHONE_SCALE / 2),
    y: Math.min(camera.y, area.y + free.height / PHONE_SCALE / 2),
  };
}

/** On the page: one frame with its title, under the "Open the board" button. */
export function pageCamera({ width, height }: Size, frame: Rect): Camera {
  const small = width < 700;
  const margin = small ? 12 : 22;
  const foot = margin + 6;
  const title = frame.height + 118;
  const scale = Math.min(
    (width - 2 * margin) / frame.width,
    small
      ? (height - foot - 66) / (frame.height + 116)
      : Math.min((height - foot - 78) / frame.height, (height - foot) / title),
  );
  const top = small ? 66 + 116 * scale : Math.max(78, 118 * scale);
  const free = (height - foot - top - frame.height * scale) / 2;
  return {
    x: frame.x + frame.width / 2,
    y: frame.y + frame.height / 2,
    scale,
    offsetX: 0,
    offsetY: top + free + (frame.height * scale) / 2 - height / 2,
  };
}

/** The widest the site's column gets, inside the border. */
const PAGE_WIDTH = 1132;

/**
 * The shape of the board on the page. 16 by 10, or taller for a narrow frame,
 * so that it fills the width with no empty space beside it.
 */
export function pageAspect(frame: Pick<Rect, "width" | "height">) {
  const scale = (PAGE_WIDTH - 44) / frame.width;
  const height =
    28 + Math.max(78 + frame.height * scale, (frame.height + 118) * scale);
  return Math.min(16 / 10, PAGE_WIDTH / height);
}

/** Where the board's own (0, 0) lands on screen. */
export function boardOrigin(camera: Camera, { width, height }: Size) {
  return {
    left: width / 2 + camera.offsetX - camera.x * camera.scale,
    top: height / 2 + camera.offsetY - camera.y * camera.scale,
  };
}

/** Zooms so that the point under the pointer stays under it. */
export function zoomAt(
  camera: Camera,
  { width, height }: Size,
  pointer: { x: number; y: number },
  factor: number,
): Camera {
  const scale = clampScale(camera.scale * factor);
  const dx = pointer.x - width / 2 - camera.offsetX;
  const dy = pointer.y - height / 2 - camera.offsetY;
  return {
    ...camera,
    scale,
    x: camera.x + dx / camera.scale - dx / scale,
    y: camera.y + dy / camera.scale - dy / scale,
  };
}

/**
 * A point on the way from one camera to another. The scale changes evenly to
 * the eye, and the position follows it, so the glide does not swing around.
 */
export function mixCameras(from: Camera, to: Camera, progress: number): Camera {
  const mix = (a: number, b: number, at: number) => a + (b - a) * at;
  const scale = from.scale * Math.pow(to.scale / from.scale, progress);
  const travel =
    Math.abs(to.scale / from.scale - 1) < 0.02
      ? progress
      : (1 / scale - 1 / from.scale) / (1 / to.scale - 1 / from.scale);
  return {
    scale,
    x: mix(from.x, to.x, travel),
    y: mix(from.y, to.y, travel),
    offsetX: mix(from.offsetX, to.offsetX, progress),
    offsetY: mix(from.offsetY, to.offsetY, progress),
  };
}

export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
