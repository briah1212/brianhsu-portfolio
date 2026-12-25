import type { ComponentType } from "react";
import type { BoardArt } from "@/content/boards";
import { DocketFile } from "./DocketFile";
import { NudgeAlert, NudgeRide, NudgeRoutes } from "./NudgePhones";
import { QuantumCircuit } from "./QuantumCircuit";

export const BOARD_ART: Record<BoardArt, ComponentType> = {
  "docket-file": DocketFile,
  "nudge-routes": NudgeRoutes,
  "nudge-ride": NudgeRide,
  "nudge-alert": NudgeAlert,
  "quantum-circuit": QuantumCircuit,
};
