import type {
  BoardArrow,
  BoardFrame,
  BoardItem,
  BoardPoint,
  BoardSpec,
} from "@/content/boards";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedFrame extends Rect {
  frame: BoardFrame;
}

export interface PlacedLink {
  points: BoardPoint[];
  label: string;
  text: string;
  /** Center of the label. */
  tag: BoardPoint;
}

export interface BoardLayout {
  frames: PlacedFrame[];
  links: PlacedLink[];
  /** Everything, titles included. */
  bounds: Rect;
}

const FRAME_GAP = 240;
const ROW_GAP = 310;
/** Room above each frame for its number and title. */
export const TITLE_HEIGHT = 108;

/** Puts the frames side by side in rows and joins them in reading order. */
export function layoutBoard(spec: BoardSpec): BoardLayout {
  const frames: PlacedFrame[] = [];
  let y = 0;
  for (const row of spec.rows) {
    let x = 0;
    for (const frame of row.frames) {
      frames.push({ frame, x, y, width: frame.width, height: row.height });
      x += frame.width + FRAME_GAP;
    }
    y += row.height + ROW_GAP;
  }

  return {
    frames,
    links: spec.links.map((text, index) =>
      linkFrames(frames[index], frames[index + 1], text),
    ),
    bounds: {
      x: 0,
      y: -TITLE_HEIGHT,
      width: Math.max(...frames.map((f) => f.x + f.width)),
      height: y - ROW_GAP + TITLE_HEIGHT,
    },
  };
}

function linkFrames(from: PlacedFrame, to: PlacedFrame, text: string) {
  const label = `From ${from.frame.title} to ${to.frame.title}: ${text}`;
  if (from.y === to.y) {
    const y = from.y + Math.floor(Math.min(from.height, to.height) / 2);
    const start = from.x + from.width;
    return {
      points: [
        [start, y],
        [to.x, y],
      ] satisfies BoardPoint[],
      label,
      text,
      tag: [(start + to.x) / 2 - 4, y - 56] as const,
    };
  }
  // Down to the next row: out of the bottom, along the gap, into the top.
  const startX = from.x + 120;
  const isFarLeft = from.x - to.x - to.width > 100;
  const endX =
    to.x + (isFarLeft ? to.width - 70 : Math.min(720, to.width - 70));
  const startY = from.y + from.height + 8;
  const middle = startY + 70;
  return {
    points: [
      [startX, startY],
      [startX, middle],
      [endX, middle],
      [endX, to.y],
    ] satisfies BoardPoint[],
    label,
    text,
    tag: [(startX + endX) / 2, middle] as const,
  };
}

/** The points an arrow goes through, in its frame's units. */
export function arrowPoints(
  arrow: BoardArrow,
  items: readonly BoardItem[],
): readonly BoardPoint[] {
  if ("points" in arrow) return arrow.points;
  const from = findBox(items, arrow.from);
  const to = findBox(items, arrow.to);
  const middle = (box: Rect) => ({
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
  });
  const a = middle(from);
  const b = middle(to);

  if (to.x + to.width <= from.x) {
    return [
      [from.x, a.y],
      [to.x + to.width, a.y],
    ];
  }
  if (to.x >= from.x + from.width) {
    const start = from.x + from.width;
    const turn = Math.round((start + to.x) / 2);
    return corners([start, a.y], [turn, a.y], [turn, b.y], [to.x, b.y]);
  }
  const start = from.y + from.height;
  const turn = Math.round((start + to.y) / 2);
  return corners([a.x, start], [a.x, turn], [b.x, turn], [b.x, to.y]);
}

/** Drops the two middle points when the line is already straight. */
function corners(
  start: BoardPoint,
  turnA: BoardPoint,
  turnB: BoardPoint,
  end: BoardPoint,
): BoardPoint[] {
  const straight =
    Math.abs(turnA[0] - turnB[0]) < 2 && Math.abs(turnA[1] - turnB[1]) < 2;
  return straight ? [start, end] : [start, turnA, turnB, end];
}

function findBox(items: readonly BoardItem[], id: string): Rect {
  const item = items.find((candidate) => candidate.id === id);
  if (!item || !("height" in item)) {
    throw new Error(`Board arrow points at "${id}", which has no box`);
  }
  return item;
}
