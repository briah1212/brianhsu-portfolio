import type { AppId, Point } from "@/types";

/** Marks an app's icon in the dock, so windows can shrink into it. */
export const DOCK_ICON_ATTRIBUTE = "data-dock-app";

export function getDockIconCenter(appId: AppId): Point | undefined {
  const rect = document
    .querySelector(`[${DOCK_ICON_ATTRIBUTE}="${appId}"]`)
    ?.getBoundingClientRect();
  if (!rect) return undefined;
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
