// A board is written as data: rows of frames, with cards, notes, pictures and
// arrows inside each frame. Sizes are in board units (1 unit = 1px at 100%)
// and positions count from the frame's top left corner.

export type BoardFill = "white" | "mist" | "sky" | "lake" | "sun" | "navy";

export type BoardIcon =
  | "bolt"
  | "cam"
  | "cap"
  | "chip"
  | "clock"
  | "code"
  | "copy"
  | "db"
  | "eye"
  | "keys"
  | "laptop"
  | "lock"
  | "pin"
  | "search"
  | "server"
  | "tap"
  | "train"
  | "user"
  | "wave"
  | "wifi";

/** Pictures drawn in code instead of loaded: see components/board/art. */
export type BoardArt =
  | "docket-file"
  | "nudge-routes"
  | "nudge-ride"
  | "nudge-alert"
  | "quantum-circuit";

interface Placed {
  /** Only needed when an arrow points at it. Unique in its frame. */
  id?: string;
  x: number;
  y: number;
  width: number;
}

interface Sized extends Placed {
  height: number;
}

/** A solid card with a title, and maybe a line of text and an icon. */
export interface BoardCard extends Sized {
  kind: "card";
  title: string;
  body?: string;
  icon?: BoardIcon;
  /** White when left out. */
  fill?: BoardFill;
  dashed?: boolean;
  centered?: boolean;
  titleSize?: number;
  bodySize?: number;
}

/** A sticky note. */
export interface BoardNote extends Sized {
  kind: "note";
  text: string;
  fill: BoardFill;
  size: number;
  /** Degrees. */
  tilt?: number;
}

/** Text with no box around it. */
export interface BoardText extends Placed {
  kind: "text";
  text: string;
  size: number;
  /** Plain ink text when left out. */
  style?: "title" | "label" | "strong" | "medium";
  centered?: boolean;
}

export interface BoardImage extends Sized {
  kind: "image";
  src: string;
  alt: string;
  caption?: string;
  /** Show the whole picture instead of filling the box. */
  contain?: boolean;
  black?: boolean;
  /** CSS object-position. */
  position?: string;
  padding?: number;
  radius?: number;
}

/** A tinted area behind a group of cards. */
export interface BoardBand extends Sized {
  kind: "band";
  label?: string;
}

/** One bar of a chart. */
export interface BoardBar extends Sized {
  kind: "bar";
  fill: BoardFill;
}

/** A labelled circle or tile: a qubit, a page of memory. */
export interface BoardShape extends Sized {
  kind: "shape";
  round?: boolean;
  text: string;
  size: number;
  fill: BoardFill;
  dashed?: boolean;
}

/** A line drawn in a box. The path is in a 440x130 space. */
export interface BoardPlot extends Sized {
  kind: "plot";
  path: string;
  label: string;
}

export interface BoardArtItem extends Sized {
  kind: "art";
  art: BoardArt;
  label: string;
}

export type BoardItem =
  | BoardCard
  | BoardNote
  | BoardText
  | BoardImage
  | BoardBand
  | BoardBar
  | BoardShape
  | BoardPlot
  | BoardArtItem;

export type BoardPoint = readonly [x: number, y: number];

/**
 * An arrow names the two items it joins, so moving one moves the arrow.
 * Arrows with corners of their own list their points instead.
 */
export type BoardArrow = {
  /** Read out by screen readers. */
  label?: string;
  dashed?: boolean;
} & (
  | { from: string; to: string }
  | { points: readonly BoardPoint[]; plain?: boolean }
);

export interface BoardFrame {
  title: string;
  width: number;
  items: readonly BoardItem[];
  arrows?: readonly BoardArrow[];
}

export interface BoardSpec {
  /** One word or two between each frame and the next: "so I made". */
  links: readonly string[];
  /**
   * Title of the frame the project page shows before the board is opened.
   * The second one when left out.
   */
  pageFrame?: string;
  /** At most four frames in all. */
  rows: readonly { height: number; frames: readonly BoardFrame[] }[];
}
