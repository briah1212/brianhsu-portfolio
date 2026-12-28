/**
 * The edges of the laptop's open lid, in the laptop picture: where the little
 * guy can look over. The picture is 1500 by 1204.
 */
const SIZE = { width: 1500, height: 1204 };
const TOP = { x: 80, y: 119, slope: -0.1064 };
const RIGHT = { x: 899, y: 60, slope: 0.2 };

export type Side = "top" | "right";

/** A point on an edge, as parts of the picture, and the edge's own angle. */
export function edgeAt(side: Side, along: number) {
  if (side === "top") {
    const x = along * SIZE.width;
    const y = TOP.y + (x - TOP.x) * TOP.slope;
    return { x: along, y: y / SIZE.height, angle: Math.atan(TOP.slope) };
  }
  const y = along * SIZE.height;
  const x = RIGHT.x + (y - RIGHT.y) * RIGHT.slope;
  return { x: x / SIZE.width, y: along, angle: Math.atan2(1, RIGHT.slope) };
}

/** Whether a point of the picture is on the laptop, near the lid's edges. */
export const isOnLid = (x: number, y: number) =>
  y > edgeAt("top", x).y && x < edgeAt("right", y).x;
