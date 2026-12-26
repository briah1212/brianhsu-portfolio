import type { Project } from "./types";
import { ratPose } from "./3d-rat-pose";
import { clipboardManager } from "./clipboard-manager";
import { optogenetics } from "./closed-loop-optogenetics";
import { docket } from "./docket";
import { hpcCluster } from "./hpc-cluster";
import { neuralVariability } from "./neural-variability";
import { nudge } from "./nudge";
import { operatingSystems } from "./operating-systems";
import { quantumComputing } from "./quantum-computing";
import { skywayGateway } from "./skyway-gateway";

export type { Project, ProjectType } from "./types";

/** Top of the Projects page, and the site's description in search results. */
export const PROJECTS_INTRO =
  "Apps I built, a supercomputer from my summer at Los Alamos, research from two labs at Michigan, and class projects.";

/** Every project, in the order the site shows them. */
export const PROJECTS: readonly Project[] = [
  nudge,
  hpcCluster,
  skywayGateway,
  ratPose,
  optogenetics,
  neuralVariability,
  clipboardManager,
  docket,
  operatingSystems,
  quantumComputing,
];

/** The three on Home. */
export const FEATURED_PROJECTS: readonly Project[] = [nudge, ratPose, docket];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

/** The projects before and after this one. The list wraps around at both ends. */
export function getNeighbors(slug: string): {
  previous: Project;
  next: Project;
} {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const at = (i: number) => PROJECTS[(i + PROJECTS.length) % PROJECTS.length];
  return { previous: at(index - 1), next: at(index + 1) };
}
