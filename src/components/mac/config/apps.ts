import type { AppConfig, AppId, Point, Size } from "@/types";
import { DESKTOP_ASSETS } from "./assets";
import { WIDGETS_MIN_WIDTH, WIDGETS_SPACE } from "./widgetLayout";

/** The laptop screen the window places were picked on. */
const REFERENCE_HEIGHT = 746;

const HOME_SIZE: Size = { width: 430, height: 380 };
const ABOUT_SIZE: Size = { width: 340, height: 460 };
const PAIR_LEFT = 112;
const PAIR_GAP = 16;
const ABOUT_OFFSET = HOME_SIZE.width + PAIR_GAP;
const PAIR_RIGHT = PAIR_LEFT + ABOUT_OFFSET + ABOUT_SIZE.width;

/** Home and About open side by side, in the middle of what the desktop icons
 * and the widgets leave free. */
const besideEachOther =
  (offset: number, y: number) =>
  ({ width, height }: Size): Point => {
    const free = width >= WIDGETS_MIN_WIDTH ? width - WIDGETS_SPACE : width;
    return {
      x: PAIR_LEFT + Math.max(0, (free - PAIR_RIGHT) / 2) + offset,
      y: y + Math.max(0, (height - REFERENCE_HEIGHT) / 2),
    };
  };

export const APPS: readonly AppConfig[] = [
  {
    id: "home",
    title: "Home",
    icon: DESKTOP_ASSETS.book,
    defaultSize: HOME_SIZE,
    position: besideEachOther(0, 170),
  },
  {
    id: "about",
    title: "About",
    icon: DESKTOP_ASSETS.fileNormal,
    defaultSize: ABOUT_SIZE,
    position: besideEachOther(ABOUT_OFFSET, 130),
  },
  {
    id: "projects",
    title: "Projects",
    icon: DESKTOP_ASSETS.folder,
    defaultSize: { width: 620, height: 376 },
    position: () => ({ x: 150, y: 120 }),
  },
  {
    id: "contact",
    title: "Contact",
    icon: DESKTOP_ASSETS.mail,
    defaultSize: { width: 440, height: 400 },
  },
  {
    id: "terminal",
    title: "Terminal",
    icon: DESKTOP_ASSETS.fileCode,
    defaultSize: { width: 600, height: 400 },
  },
  {
    id: "code",
    title: "Code",
    icon: DESKTOP_ASSETS.fileCode,
    defaultSize: { width: 960, height: 620 },
    position: () => ({ x: 160, y: 72 }),
  },
  {
    id: "calculator",
    title: "Calculator",
    icon: DESKTOP_ASSETS.calculator,
    defaultSize: { width: 320, height: 480 },
    resizable: false,
  },
  {
    id: "photos",
    title: "Photos",
    icon: DESKTOP_ASSETS.fileImage,
    defaultSize: { width: 720, height: 560 },
  },
  {
    id: "trash",
    title: "Trash",
    icon: DESKTOP_ASSETS.trash,
    defaultSize: { width: 720, height: 560 },
  },
  {
    id: "nudge",
    title: "Nudge",
    icon: "/mac/icons/nudge.webp",
    defaultSize: { width: 275, height: 616 },
    // Beside the Projects folder, and clear of the widgets.
    position: ({ width }) => ({ x: Math.min(800, width - 650), y: 36 }),
    resizable: false,
    isProject: true,
    isBare: true,
  },
  {
    id: "docket",
    title: "Docket",
    icon: "/mac/icons/docket.webp",
    defaultSize: { width: 1120, height: 612 },
    position: () => ({ x: 120, y: 38 }),
    isProject: true,
  },
  {
    id: "rat",
    title: "3D Rat Tracking",
    icon: "/mac/icons/rat.webp",
    defaultSize: { width: 960, height: 600 },
    position: () => ({ x: 140, y: 44 }),
    isProject: true,
  },
  {
    id: "brain",
    title: "Brain Signal and Aging",
    icon: "/mac/icons/brain.webp",
    defaultSize: { width: 960, height: 600 },
    position: () => ({ x: 140, y: 44 }),
    isProject: true,
  },
  {
    id: "textedit",
    title: "TextEdit",
    icon: DESKTOP_ASSETS.fileNormal,
    defaultSize: { width: 520, height: 320 },
    position: () => ({ x: 250, y: 250 }),
    isProject: true,
  },
];

export function getAppConfig(appId: AppId): AppConfig | undefined {
  return APPS.find((app) => app.id === appId);
}
