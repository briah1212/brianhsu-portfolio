import type { BoardSpec } from "./types";
import { clipboardManagerBoard } from "./clipboard-manager";
import { docketBoard } from "./docket";
import { nudgeBoard } from "./nudge";
import { operatingSystemsBoard } from "./operating-systems";
import { quantumComputingBoard } from "./quantum-computing";

export type * from "./types";

/** The board on each project page, by the project's slug. */
export const BOARDS: Readonly<Record<string, BoardSpec>> = {
  nudge: nudgeBoard,
  docket: docketBoard,
  "clipboard-manager": clipboardManagerBoard,
  "operating-systems": operatingSystemsBoard,
  "quantum-computing": quantumComputingBoard,
};
