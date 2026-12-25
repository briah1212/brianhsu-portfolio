import type { WindowState } from "@/types";
import { getAppConfig } from "./apps";
import { getFolderTitle } from "./categories";

export function getWindowTitle({ appId, route }: WindowState): string {
  if (appId === "projects") return getFolderTitle(route);
  return getAppConfig(appId)?.title ?? "";
}
