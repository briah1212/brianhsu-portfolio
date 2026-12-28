/** Where the camera is on its way into the laptop, as plain numbers. */

export type Vector = readonly [number, number, number];

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

/** Seconds after the click until the screen fills the window. */
export const LANDS_AT = 1.95;

const TURNS_FOR = 1.35;
const LEANS_IN = [0.85, 2] as const;
/** How far in it is once the laptop faces you, whole. */
const FACING = 0.2;

export const clamp = (x: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before `from`, 1 after `to`, and smooth between. */
export function ramp(from: number, to: number, x: number): number {
  const k = clamp((x - from) / (to - from));
  return k * k * (3 - 2 * k);
}

const map = (
  a: Vector,
  change: (x: number, axis: number) => number,
): Vector => [change(a[0], 0), change(a[1], 1), change(a[2], 2)];
const add = (a: Vector, b: Vector, k = 1) => map(a, (x, i) => x + b[i] * k);
const subtract = (a: Vector, b: Vector) => add(a, b, -1);
const blend = (a: Vector, b: Vector, k: number) =>
  map(a, (x, i) => mix(x, b[i], k));
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (a: Vector) => Math.hypot(...a);
const normalize = (a: Vector) => map(a, (x) => x / length(a));
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// The laptop, in the units it was modelled in, and the camera its picture was
// rendered with.
const SCREEN: Vector = [0, 0.15554, 0.11544];
const SCREEN_UP: Vector = [0, 0.3746, 0.9272];
const SCREEN_OUT: Vector = [0, -0.9272, 0.3746];
const SCREEN_SIZE: Size = { width: 0.3024, height: 0.1964 };
const EYE: Vector = [-0.5, -0.74, 0.4];
const LOOKS_AT: Vector = [0, 0.06, 0.085];
/** World units per pixel, one unit away, in the full render. */
const RENDER_LENS = 0.0003;
/** The page's picture is a piece of that render. */
export const PICTURE_WIDTH = 1478;
const PICTURE_HEIGHT = 1186;
const PICTURE_CENTER = [703, 563] as const;

/** How far along the way in, from 0 on the page to 1 at the screen. */
export function progressAt(seconds: number): number {
  const x = clamp(seconds / TURNS_FOR);
  const turned = FACING * x * x * x * (x * (6 * x - 15) + 10);
  const lean = clamp((seconds - LEANS_IN[0]) / (LEANS_IN[1] - LEANS_IN[0]));
  // Slow to start, fast in the middle, and soft as it lands.
  const a = lean ** 2.6;
  const b = (1 - lean) ** 2.2;
  return mix(turned, 1, a / (a + b));
}

export interface Camera {
  eye: Vector;
  right: Vector;
  up: Vector;
  ahead: Vector;
  /** World units per pixel one unit away, and the pixel it looks at. */
  lens: Vector;
  /** Pixels per world unit on the screen, once landed. */
  size: number;
  /** Where a point of the world is in the window. */
  project: (point: Vector) => [number, number];
  /** Where the middle of the laptop's screen is in the window. */
  aim: [number, number];
  /** How much smaller the screen looks than on the page: 1 there, then less. */
  shrink: number;
  /** The same, next to how it looks once landed. */
  remaining: number;
  /** The screen covers the window, and nothing else shows. */
  isInside: boolean;
  /** The part of the window the laptop and its mat are in, or null for all. */
  bounds: Rect | null;
}

/** `laptop` is where the page shows its picture of the laptop. */
export function cameraAt(progress: number, laptop: Rect, view: Size): Camera {
  // A little larger than the window, so the screen's edge ends up outside.
  const size =
    1.05 *
    Math.max(view.width / SCREEN_SIZE.width, view.height / SCREEN_SIZE.height);
  const startLens = (RENDER_LENS * PICTURE_WIDTH) / laptop.width;
  const endLens = 2 / Math.max(view.width, view.height * 1.1);
  const back = subtract(EYE, LOOKS_AT);
  const startDistance = length(back);
  const endDistance = 1 / (endLens * size);

  const turn = ramp(0, FACING * 1.15, progress);
  // A little above the screen first, like sitting down, then level with it.
  const raise = 0.12 * turn * (1 - ramp(FACING, 0.8, progress));
  const out = normalize(
    add(blend(normalize(back), SCREEN_OUT, turn), [0, 0, 1], raise),
  );
  const target = blend(LOOKS_AT, SCREEN, ramp(FACING * 0.4, 0.7, progress));
  const eye = add(
    target,
    out,
    startDistance * (endDistance / startDistance) ** progress,
  );
  const ahead = map(out, (x) => -x);
  const right = normalize(cross(ahead, [0, 0, 1]));
  const up = cross(right, ahead);

  const scale = startLens * (endLens / startLens) ** progress;
  const center = ramp(0, FACING * 1.1, progress);
  const x = mix(
    laptop.x + (PICTURE_CENTER[0] / PICTURE_WIDTH) * laptop.width,
    view.width / 2,
    center,
  );
  const y = mix(
    laptop.y + (PICTURE_CENTER[1] / PICTURE_HEIGHT) * laptop.height,
    view.height * mix(0.4, 0.5, ramp(FACING, 0.7, progress)),
    center,
  );
  const project = (point: Vector): [number, number] => {
    const from = subtract(point, eye);
    const depth = dot(from, ahead) * scale;
    return [x + dot(from, right) / depth, y - dot(from, up) / depth];
  };

  /** Behind the camera a point has no place in the window. */
  const isAhead = (point: Vector) =>
    dot(subtract(point, eye), ahead) > endDistance / 4;
  const corners = OUTLINE.every(isAhead) ? OUTLINE.map(project) : null;
  const [left, top] = project(onScreen(-0.147, 0.094));
  const [farRight, bottom] = project(onScreen(0.147, -0.094));
  const looks = length(subtract(SCREEN, eye)) * scale;
  return {
    eye,
    right,
    up,
    ahead,
    lens: [scale, x, y],
    size,
    project,
    aim: project(SCREEN),
    shrink: looks / (length(subtract(SCREEN, EYE)) * startLens),
    remaining: looks * size,
    isInside:
      left < 0 && top < 0 && farRight > view.width && bottom > view.height,
    bounds: corners && boundsOf(corners),
  };
}

function boundsOf(points: readonly (readonly [number, number])[]): Rect {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** A point of the laptop's screen, in world units from its middle. */
export const onScreen = (x: number, y: number): Vector =>
  add(add(SCREEN, [1, 0, 0], x), SCREEN_UP, y);

/** The corners of the mat on the desk, of the laptop's base, and of its lid. */
const OUTLINE: readonly Vector[] = [
  ...[-0.18, 0.18].flatMap((x): Vector[] => [
    [x, -0.16, 0],
    [x, 0.146, 0],
    [x, -0.16, 0.0126],
  ]),
  onScreen(-0.16, 0.108),
  onScreen(0.16, 0.108),
];

/** The room: Home's own color, until the lights go down. */
const ROOM: readonly (readonly [number, Vector])[] = [
  [0, [228, 237, 243]],
  [0.2, [224, 235, 243]],
  [0.55, [142, 176, 210]],
  [0.85, [58, 86, 140]],
  [1.15, [18, 25, 58]],
  [1.5, [7, 9, 24]],
];
/** The same room with its lights off already. */
const DARK_ROOM: typeof ROOM = [
  [0, [11, 16, 38]],
  [1.5, [7, 9, 24]],
];
export function roomColorAt(seconds: number, isNight = false): Vector {
  const room = isNight ? DARK_ROOM : ROOM;
  const next = room.findIndex(([at]) => at > seconds);
  if (next <= 0) return (next ? room[room.length - 1] : room[0])[1];
  const [[from, a], [to, b]] = [room[next - 1], room[next]];
  const k = (seconds - from) / (to - from);
  return blend(a, b, k);
}

/** How much of the page the room's color covers, until none of it is left. */
export const veilAt = (seconds: number): number => ramp(0.25, 0.85, seconds);
