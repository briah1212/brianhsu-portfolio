export const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
export const blend = (from: number, to: number, part: number) =>
  from + (to - from) * part;
/** Slow at both ends. */
export const smooth = (part: number) => part * part * (3 - 2 * part);
/** How much of the way to go this frame, at this rate a second. */
export const ease = (rate: number, seconds: number) =>
  Math.min(1, rate * seconds);
export const between = (least: number, most: number) =>
  least + (most - least) * Math.random();
export const pick = <T>(list: readonly T[]): T | undefined =>
  list[Math.floor(Math.random() * list.length)];
export const RADIANS = Math.PI / 180;
