import type {
  BoardArrow,
  BoardArt,
  BoardArtItem,
  BoardBand,
  BoardBar,
  BoardCard,
  BoardFill,
  BoardImage,
  BoardNote,
  BoardPlot,
  BoardPoint,
  BoardShape,
  BoardText,
} from "./types";

// Short ways to write the things on a board, one per line.

/** [x, y, width, height] from the frame's top left corner. */
type Box = readonly [x: number, y: number, width: number, height: number];

type Extra<T, Written extends keyof T> = Partial<
  Omit<T, "kind" | "x" | "y" | "width" | "height" | Written>
>;

const box = ([x, y, width, height]: Box) => ({ x, y, width, height });

export const card = (
  at: Box,
  title: string,
  body = "",
  extra: Extra<BoardCard, "title" | "body"> = {},
): BoardCard => ({ kind: "card", ...box(at), title, body, ...extra });

export const note = (
  at: Box,
  fill: BoardFill,
  text: string,
  { size = 24, ...extra }: Extra<BoardNote, "text" | "fill"> = {},
): BoardNote => ({ kind: "note", ...box(at), fill, text, size, ...extra });

export const text = (
  [x, y, width]: readonly [x: number, y: number, width: number],
  size: number,
  value: string,
  extra: Extra<BoardText, "text" | "size"> = {},
): BoardText => ({ kind: "text", x, y, width, size, text: value, ...extra });

export const title = (
  at: readonly [x: number, y: number, width: number],
  size: number,
  value: string,
): BoardText => text(at, size, value, { style: "title" });

export const image = (
  at: Box,
  src: string,
  alt: string,
  extra: Extra<BoardImage, "src" | "alt"> = {},
): BoardImage => ({ kind: "image", ...box(at), src, alt, ...extra });

export const band = (at: Box, label?: string, id?: string): BoardBand => ({
  kind: "band",
  ...box(at),
  label,
  id,
});

export const bar = (at: Box, fill: BoardFill): BoardBar => ({
  kind: "bar",
  ...box(at),
  fill,
});

export const shape = (
  at: Box,
  fill: BoardFill,
  value: string,
  size: number,
  extra: Extra<BoardShape, "text" | "fill" | "size"> = {},
): BoardShape => ({
  kind: "shape",
  ...box(at),
  fill,
  text: value,
  size,
  ...extra,
});

export const plot = (
  at: Box,
  path: string,
  label: string,
  extra: Extra<BoardPlot, "path" | "label"> = {},
): BoardPlot => ({
  kind: "plot",
  ...box(at),
  path,
  label,
  ...extra,
});

export const art = (at: Box, name: BoardArt, label: string): BoardArtItem => ({
  kind: "art",
  ...box(at),
  art: name,
  label,
});

/** Joins two items by id. The label is for screen readers. */
export const arrow = (
  from: string,
  to: string,
  label: string,
  extra: { dashed?: boolean } = {},
): BoardArrow => ({ from, to, label, ...extra });

/** An arrow with corners of its own. */
export const arrowAlong = (
  points: readonly BoardPoint[],
  label: string,
  extra: { dashed?: boolean } = {},
): BoardArrow => ({ points, label, ...extra });

/** A line with no arrowhead. */
export const line = (...points: readonly BoardPoint[]): BoardArrow => ({
  points,
  plain: true,
});
