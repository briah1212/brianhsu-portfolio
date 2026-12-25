import { PROJECTS } from "@/content/projects";
import type { ClassNote } from "@/content/projects/types";
import type { ProjectCategory } from "@/types";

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

export interface MacProject {
  slug: string;
  name: string;
  folder: ProjectCategory;
  note: ClassNote;
}

/** Everything in the Projects folder. It fills itself from src/content. */
export const MAC_PROJECTS: readonly MacProject[] = PROJECTS.flatMap(
  ({ slug, mac }) => (mac ? [{ slug, ...mac }] : []),
);

export const getMacProject = (slug: string): MacProject | undefined =>
  MAC_PROJECTS.find((project) => project.slug === slug);

export const getCategory = (id: string) =>
  PROJECT_CATEGORIES.find((category) => category.id === id);

/** Where its note sits in the Code app: in a folder named like its own. */
export const getNotePath = ({ folder, note }: MacProject) =>
  `${folder}/${note.file}`;

/** The name of a folder window: a category, a class, or all of Projects. */
export function getFolderTitle(route?: string): string {
  if (!route) return "Projects";
  return (
    getCategory(route)?.title ?? getMacProject(route)?.name ?? "Projects"
  );
}
