import { PROJECTS } from "@/content/projects";
import type { MacEntry } from "@/content/projects/types";
import type { ProjectCategory } from "@/types";
import { getAppConfig } from "./apps";
import { DESKTOP_ASSETS } from "./assets";

export const PROJECT_CATEGORIES: readonly {
  id: ProjectCategory;
  title: string;
}[] = [
  { id: "academics", title: "Academics" },
  { id: "work", title: "Work" },
  { id: "research", title: "Research" },
  { id: "systems", title: "Systems" },
  { id: "personal", title: "Personal" },
];

/** The Projects folder shows what you can try first, and classes last. */
const FOLDER_ORDER: readonly ProjectCategory[] = [
  "personal",
  "work",
  "research",
  "systems",
  "academics",
];

/** Everything in the Projects folder. It fills itself from src/content. */
export const MAC_PROJECTS: readonly MacEntry[] = PROJECTS.flatMap(
  ({ mac }) => mac ?? [],
).sort(
  (a, b) => FOLDER_ORDER.indexOf(a.folder) - FOLDER_ORDER.indexOf(b.folder),
);

export const getMacProject = (id: string): MacEntry | undefined =>
  MAC_PROJECTS.find((project) => project.id === id);

export const getCategory = (id: string) =>
  PROJECT_CATEGORIES.find((category) => category.id === id);

type MacClass = Extract<MacEntry, { note: unknown }>;

/** A class, which is a folder with a note in it. */
export const isClass = (project: MacEntry): project is MacClass =>
  "note" in project;

export const getProjectIcon = (project: MacEntry): string => {
  if (isClass(project)) return DESKTOP_ASSETS.folder;
  if (project.id === "clipboard") return DESKTOP_ASSETS.fileNormal;
  return getAppConfig(project.id)!.icon;
};

/** Where its note sits in the Code app: in a folder named like its own. */
export const getNotePath = ({ folder, note }: MacClass) =>
  `${folder}/${note.file}`;

/** The name of a folder window: a category, a class, or all of Projects. */
export function getFolderTitle(route?: string): string {
  if (!route) return "Projects";
  return getCategory(route)?.title ?? getMacProject(route)?.name ?? "Projects";
}
