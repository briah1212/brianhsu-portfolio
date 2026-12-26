import {
  isClass,
  MAC_PROJECTS,
  PROJECT_CATEGORIES,
} from "@/components/mac/config/categories";
import { EXPERIENCES, FOCUS_AREAS, PROFILE, SKILLS } from "@/content/profile";
import { PROJECTS, type Project } from "@/content/projects";
import type { ProjectCategory } from "@/types";

/** A folder, or a file's text. */
export type Node = string | { [name: string]: Node };

export const HOME = "/home/brian";

const list = (items: readonly string[]) =>
  items.map((item) => `- ${item}`).join("\n");

/** Projects without a place on the Mac's desktop are still in here. */
const FOLDERS: Record<Project["type"], ProjectCategory> = {
  apps: "personal",
  systems: "systems",
  research: "research",
  academics: "academics",
};

const PLACES = PROJECTS.map((project) => ({
  project,
  id: project.mac?.id ?? project.slug,
  folder: project.mac?.folder ?? FOLDERS[project.type],
}));

function getProjectFiles({ title, summary, facts, tags, mac }: Project): Node {
  return {
    "README.md": [
      `# ${title}`,
      summary,
      `When: ${facts.when}\nWith: ${facts.with}\nRole: ${facts.role}`,
      `Built with: ${facts.builtWith}`,
    ].join("\n\n"),
    "tech-stack.txt": tags.join("\n"),
    ...(mac && isClass(mac) ? { [mac.note.file]: mac.note.text } : {}),
  };
}

const INTROS: Partial<Record<ProjectCategory, string>> = {
  work: EXPERIENCES.map(
    ({ org, period, role, detail }) =>
      `## ${org} (${period})\n**${role}**\n\n${detail}`,
  ).join("\n\n"),
  academics: `## Education\n${PROFILE.education.degree}\n${PROFILE.education.school}`,
};

function getFolderFiles(folder: ProjectCategory, title: string): Node {
  const inside = PLACES.filter((place) => place.folder === folder);
  const names = inside.map(({ id, project }) => `${id}: ${project.title}`);
  return {
    "README.md": [
      `# ${title}`,
      INTROS[folder],
      names.length > 0 && `## Projects\n${list(names)}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    ...Object.fromEntries(
      inside.map(({ id, project }) => [id, getProjectFiles(project)]),
    ),
  };
}

const RESUME = [
  `${PROFILE.name}\n${PROFILE.education.degree}\n${PROFILE.education.school}`,
  PROFILE.intro,
  "## Experience",
  ...EXPERIENCES.map(
    ({ org, period, role, detail }) => `${org} (${period})\n${role}\n${detail}`,
  ),
  `## Skills\n${SKILLS.join(", ")}`,
  `## Focus Areas\n${FOCUS_AREAS.join("\n")}`,
].join("\n\n");

export const FILES: Node = {
  portfolio: Object.fromEntries(
    PROJECT_CATEGORIES.map(({ id, title }) => [id, getFolderFiles(id, title)]),
  ),
  home: {
    brian: {
      "resume.txt": RESUME,
      "contact.txt": `${PROFILE.name}\n${PROFILE.location}\n\nUse the 'contact' command to open Contact.\nUse the 'about' command to learn more.`,
      "skills.txt": `Technical Skills:\n${SKILLS.join("\n")}\n\nFocus Areas:\n${FOCUS_AREAS.join("\n")}`,
    },
  },
  about: {
    "README.md": `# About ${PROFILE.name}\n\n${PROFILE.about.lead}\n\n${PROFILE.intro}\n\nType 'neofetch' for system info.\nType 'ls /portfolio' to explore projects.`,
  },
};

/** What `open` can open, by the name you type. */
export const PROJECT_IDS = MAC_PROJECTS.map(({ id }) => id);

export function resolvePath(cwd: string, target: string): string {
  const path = target.startsWith("/")
    ? target
    : target === "~" || target.startsWith("~/")
      ? HOME + target.slice(1)
      : `${cwd}/${target}`;
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return `/${parts.join("/")}`;
}

export function getNode(path: string): Node | undefined {
  let node: Node | undefined = FILES;
  for (const name of path.split("/").filter(Boolean)) {
    if (typeof node !== "object" || !Object.hasOwn(node, name)) return;
    node = node[name];
  }
  return node;
}

/** Names in a folder, or nothing if it isn't one. */
export function listFolder(path: string): string[] | undefined {
  const node = getNode(path);
  return typeof node === "object" ? Object.keys(node).sort() : undefined;
}

/** A project's summary, from anywhere, by the name `open` takes. */
export function readProject(id: string): string | undefined {
  const place = PLACES.find((place) => place.id === id.toLowerCase());
  return (
    place &&
    readFile(`/portfolio/${place.folder}/${id.toLowerCase()}/README.md`)
  );
}

export function readFile(path: string): string | undefined {
  const node = getNode(path);
  return typeof node === "string" ? node : undefined;
}
