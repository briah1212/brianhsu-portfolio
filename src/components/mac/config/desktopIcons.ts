import { DESKTOP_ASSETS } from "@/components/mac/config/assets";
import type { AppId, DesktopIconId } from "@/types";

interface DesktopIcon {
  id: DesktopIconId;
  appId: AppId;
  title: string;
  iconSrc: string;
}

export const DESKTOP_ICONS: readonly DesktopIcon[] = [
  {
    id: "trash",
    appId: "trash",
    title: "Trash",
    iconSrc: DESKTOP_ASSETS.trash,
  },
  {
    id: "calculator",
    appId: "calculator",
    title: "Calculator",
    iconSrc: DESKTOP_ASSETS.calculator,
  },
  {
    id: "fileImage",
    appId: "photos",
    title: "Photos",
    iconSrc: DESKTOP_ASSETS.fileImage,
  },
];
