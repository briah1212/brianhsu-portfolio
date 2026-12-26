import type { Project, ProjectType } from "./types";

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  apps: "Apps",
  systems: "Systems",
  research: "Research",
  academics: "Academics",
};

/** "Apps · 2026" */
export function projectLabel({ type, year }: Pick<Project, "type" | "year">) {
  return `${PROJECT_TYPE_LABELS[type]} · ${year}`;
}
