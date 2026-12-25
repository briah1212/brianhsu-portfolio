"use client";

import { DESKTOP_ASSETS } from "@/components/mac/config/assets";
import { PROJECT_CATEGORIES } from "@/components/mac/config/categories";
import { DESKTOP_ICONS } from "@/components/mac/config/desktopIcons";
import { useWindowStore } from "@/store/windowStore";
import { DesktopItem } from "./DesktopItem";

export function DesktopFolders() {
  const folderPositions = useWindowStore((s) => s.folderPositions);
  const desktopIconPositions = useWindowStore((s) => s.desktopIconPositions);
  // These never change, so there is nothing to subscribe to.
  const { openApp, updateFolderPosition, updateDesktopIconPosition } =
    useWindowStore.getState();

  return (
    <div className="desktop-folders pointer-events-none absolute inset-0 z-[5]">
      {PROJECT_CATEGORIES.map(({ id, title }) => (
        <DesktopItem
          key={id}
          itemId={id}
          title={title}
          iconSrc={DESKTOP_ASSETS.folder}
          {...folderPositions[id]}
          onActivate={() => openApp("projects", { route: id })}
          onPositionChange={(x, y) => updateFolderPosition(id, x, y)}
        />
      ))}
      {DESKTOP_ICONS.map(({ id, appId, title, iconSrc }) => (
        <DesktopItem
          key={id}
          itemId={id}
          title={title}
          iconSrc={iconSrc}
          {...desktopIconPositions[id]}
          onActivate={() => openApp(appId)}
          onPositionChange={(x, y) => updateDesktopIconPosition(id, x, y)}
        />
      ))}
    </div>
  );
}
