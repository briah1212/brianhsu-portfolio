import type { ComponentType } from "react";
import type { BoardArt } from "@/content/boards";
import { NudgeAlert, NudgeRide, NudgeRoutes } from "./NudgePhones";

export const BOARD_ART: Record<BoardArt, ComponentType> = {
  "nudge-routes": NudgeRoutes,
  "nudge-ride": NudgeRide,
  "nudge-alert": NudgeAlert,
};
