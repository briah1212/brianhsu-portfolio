import type { MacFolder } from "@/content/projects/types";

export type AppId =
  | "home"
  | "about"
  | "projects"
  | "contact"
  | "terminal"
  | "calculator"
  | "photos"
  | "trash"
  | "code"
  | "nudge"
  | "docket"
  | "textedit"
  | "rat"
  | "brain";

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface AppConfig {
  id: AppId;
  title: string;
  icon: string;
  defaultSize: Size;
  /** Where it opens. Without one, windows step down and to the right. */
  position?: (viewport: Size) => Point;
  /** Allow window resizing (default: true). */
  resizable?: boolean;
  /** Opened from the Projects folder, and only in the dock while it is open. */
  isProject?: boolean;
  /** Only a title bar, with the app floating under it. */
  isBare?: boolean;
}

export interface WindowState extends Point, Size {
  id: string;
  appId: AppId;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  /** Bounds saved before maximize, used to restore on un-maximize. */
  preMaximizeBounds?: Point & Size;
  /** Projects only: the folder it shows. */
  route?: string;
  /** Projects only: the folder it was opened on, which is where Back leads. */
  root?: string;
  /** The dock icon the window is growing out of. */
  origin?: Point;
}

export type ProjectCategory = MacFolder;

export type DesktopIconId = "trash" | "calculator" | "fileImage";
