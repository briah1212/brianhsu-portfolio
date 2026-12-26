import type { BoardSpec } from "./types";
import { ratPoseBoard } from "./3d-rat-pose";
import { clipboardManagerBoard } from "./clipboard-manager";
import { optogeneticsBoard } from "./closed-loop-optogenetics";
import { docketBoard } from "./docket";
import { hpcClusterBoard } from "./hpc-cluster";
import { neuralVariabilityBoard } from "./neural-variability";
import { nudgeBoard } from "./nudge";
import { operatingSystemsBoard } from "./operating-systems";
import { quantumComputingBoard } from "./quantum-computing";
import { skywayGatewayBoard } from "./skyway-gateway";

export type * from "./types";

/** The board on each project page, by the project's slug. */
export const BOARDS: Readonly<Record<string, BoardSpec>> = {
  nudge: nudgeBoard,
  docket: docketBoard,
  "clipboard-manager": clipboardManagerBoard,
  "hpc-cluster": hpcClusterBoard,
  "skyway-gateway": skywayGatewayBoard,
  "3d-rat-pose": ratPoseBoard,
  "closed-loop-optogenetics": optogeneticsBoard,
  "neural-variability": neuralVariabilityBoard,
  "operating-systems": operatingSystemsBoard,
  "quantum-computing": quantumComputingBoard,
};
