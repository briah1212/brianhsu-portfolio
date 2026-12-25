import type { BoardSpec } from "./types";
import { nudgeBoard } from "./nudge";

export type * from "./types";

/** The board on each project page, by the project's slug. */
export const BOARDS: Readonly<Record<string, BoardSpec>> = {
  nudge: nudgeBoard,
};
