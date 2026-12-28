import { blend, RADIANS, smooth } from "./motion";

/**
 * One stride of a leg as he runs: when, how far the thigh is forward, and how
 * far the knee is bent, in degrees. The other leg is half a stride behind.
 */
const STRIDE = [
  [0, 40, 10],
  [0.12, 26, 34],
  [0.25, 0, 24],
  [0.38, -28, 12],
  [0.48, -44, 30],
  [0.62, -20, 98],
  [0.75, 24, 112],
  [0.88, 54, 62],
  [1, 40, 10],
] as const;

const THIGH = 25;
const SHIN = 39;
export const LEG = THIGH + SHIN;

/** Any number: a whole one is where a stride starts. */
export function strideAt(phase: number) {
  const part = phase - Math.floor(phase);
  const next = Math.max(
    1,
    STRIDE.findIndex(([at]) => at >= part),
  );
  const [from, to] = [STRIDE[next - 1], STRIDE[next]];
  const k = smooth((part - from[0]) / (to[0] - from[0]));
  return { thigh: blend(from[1], to[1], k), knee: blend(from[2], to[2], k) };
}

/** How far below the hip his foot is, in the drawing's units. */
export const footBelow = (thigh: number, knee: number) =>
  Math.cos(thigh * RADIANS) * THIGH + Math.cos((thigh - knee) * RADIANS) * SHIN;
