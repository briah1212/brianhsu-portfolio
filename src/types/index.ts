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
  | "code";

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

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  techStack: string[];
  problem: string;
  approach: string;
  solution: string;
  learned: string;
  /** Optional: constraints & scope for deep case studies (sanitized) */
  constraints?: string;
  /** Optional: sanitized architecture overview for deep case studies */
  architecture?: string;
  /** Optional: explicit tradeoffs section for deep case studies */
  tradeoffs?: string;
  links: ProjectLink[];
  image?: string;
  featured?: boolean;
  /** If true this project is hidden from listings (placeholder not yet ready) */
  comingSoon?: boolean;
}
