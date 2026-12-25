import {
  getMacProject,
  MAC_PROJECTS,
  PROJECT_CATEGORIES,
} from "@/components/mac/config/categories";
import { EXPERIENCES, FOCUS_AREAS, PROFILE, SKILLS } from "@/content/profile";
import type { MacEntry } from "@/content/projects/types";
import type { AppId, ProjectCategory } from "@/types";
import {
  getNode,
  HOME,
  listFolder,
  type Node,
  PROJECT_IDS,
  readFile,
  readProject,
  resolvePath,
} from "./files";

const HELP = `Available commands:
  Navigation:
    pwd                    - print working directory
    ls [path]              - list directory contents
    cd <path>              - change directory (supports /, ~, .., relative paths)
    cat <file>             - display file contents
    find <pattern>         - find files matching pattern
    grep <pattern> <file>  - search for pattern in file

  Projects:
    ls projects            - list what you can open
    open <name>            - open one

  Apps:
    about                  - open About app
    contact                - open Contact app

  System:
    whoami                 - show user info
    neofetch               - display system information
    theme                  - toggle dark/light mode
    changelog              - show version history
    clear                  - clear terminal
    help                   - show this message

  Tips:
    • Virtual filesystem mapped to portfolio structure
    • Use Tab for path/command auto-completion
    • Use ↑/↓ arrows for command history
    • Try: cd /portfolio/work && ls`;

const CHANGELOG = `v2.7.0 (Dec 2026)
  • New website, with this Mac inside the laptop
  • Lock screen, Log Out, and a Trash that works
  • Nudge, Docket and the Clipboard Manager to try
  • New icons, photos and widgets

v1.3.0 (Jan 2026)
  • Virtual filesystem with portfolio-focused structure
  • Enhanced cd, ls, pwd, cat with full path support
  • Added grep, find commands
  • Path resolution (., .., ~, absolute/relative)
  • Enhanced tab completion for filesystem paths

v1.2.0 (Jan 2026)
  • Enhanced terminal with command history & tab completion
  • Added ls, cd, cat, neofetch commands
  • Improved project navigation

v1.1.0 (Dec 2025)
  • Added project case studies
  • Desktop folder organization
  • Theme toggle support

v1.0.0 (Nov 2025)
  • Initial release
  • macOS-inspired desktop environment
  • Portfolio showcase with terminal`;

const NEOFETCH = `
    ____       _             ____  ____  
   | __ ) _ __(_) __ _ _ __ / __ \\/ ___| 
   |  _ \\| '__| |/ _\` | '_ \\| |  | \\___ \\ 
   | |_) | |  | | (_| | | | | |__| |___) |
   |____/|_|  |_|\\__,_|_| |_|\\____/|____/ 

${PROFILE.name}@portfolio
${"-".repeat(50)}
OS:          Brian OS v2.7
Shell:       bh-terminal
Education:   ${PROFILE.education.studied}
             ${PROFILE.education.school}
Location:    ${PROFILE.location}
Projects:    ${MAC_PROJECTS.length} to open
Skills:      ${SKILLS.join(", ")}
Focus:       ${FOCUS_AREAS.slice(0, 3).join(", ")}

Recent Work:
${EXPERIENCES.slice(0, 2)
  .map(({ org, period, role }) => `  ${org} (${period})\n  ${role}`)
  .join("\n\n")}

Type 'help' for available commands.`;

const PROJECT_LIST = PROJECT_CATEGORIES.map(({ id, title }) => {
  const names = MAC_PROJECTS.filter(({ folder }) => folder === id).map(
    (project) => `  • ${project.id} - ${project.name}`,
  );
  return names.length > 0 ? `\n${title}:\n${names.join("\n")}` : "";
})
  .filter(Boolean)
  .join("\n");

/** What the commands can do to the Mac around them. */
export interface TerminalActions {
  openApp: (appId: AppId) => void;
  openFolder: (folder: ProjectCategory) => void;
  openProject: (project: MacEntry) => void;
  toggleTheme: () => void;
}

interface Result {
  output?: string;
  /** Where it moved to. */
  cwd?: string;
}

type Command = (
  args: string[],
  cwd: string,
  actions: TerminalActions,
) => Result | string;

function findPaths(node: Node, path: string, pattern: string): string[] {
  if (typeof node === "string") return [];
  return Object.entries(node).flatMap(([name, child]) => {
    const childPath = `${path === "/" ? "" : path}/${name}`;
    return [
      ...(name.toLowerCase().includes(pattern) ? [childPath] : []),
      ...findPaths(child, childPath, pattern),
    ];
  });
}

const COMMANDS: Record<string, Command> = {
  help: () => HELP,
  pwd: (_, cwd) => cwd,
  ls: ([first, ...rest], cwd) => {
    if (first === "folders") {
      return PROJECT_CATEGORIES.map(
        ({ id, title }) => `  ${id.padEnd(12)} - ${title}`,
      ).join("\n");
    }
    if (first === "projects") return PROJECT_LIST;
    const target = [first, ...rest].filter(Boolean).join(" ");
    const path = resolvePath(cwd, target);
    const names = listFolder(path);
    if (!names) {
      return `ls: cannot access '${target}': No such file or directory`;
    }
    return names
      .map((name) => (listFolder(`${path}/${name}`) ? `${name}/` : name))
      .join("\n");
  },
  cd: (args, cwd, { openFolder }) => {
    const target = args.join(" ");
    if (!target) return { cwd: HOME };
    // The name of a folder on the desktop also opens that folder.
    const category = PROJECT_CATEGORIES.find(
      ({ id }) => id === target.toLowerCase(),
    );
    if (category) {
      const { id, title } = category;
      const count = MAC_PROJECTS.filter(({ folder }) => folder === id).length;
      const path = `/portfolio/${id}`;
      openFolder(id);
      return {
        cwd: path,
        output: `Opening ${title} folder (${count === 1 ? "1 item" : `${count} items`})...\nFilesystem path: ${path}`,
      };
    }
    const path = resolvePath(cwd, target);
    if (listFolder(path)) return { cwd: path };
    return getNode(path) === undefined
      ? `cd: no such file or directory: ${target}`
      : `cd: not a directory: ${target}`;
  },
  cat: (args, cwd) => {
    const target = args.join(" ");
    if (!target) return "Usage: cat <file>";
    return (
      readFile(resolvePath(cwd, target)) ??
      readProject(target) ??
      `cat: ${target}: No such file or directory`
    );
  },
  find: (args, cwd) => {
    const pattern = args.join(" ").toLowerCase();
    if (!pattern) return "Usage: find <pattern>";
    const found = findPaths(getNode(cwd) ?? {}, cwd, pattern);
    return found.join("\n") || `find: no matches for '${pattern}'`;
  },
  grep: ([word, ...rest], cwd) => {
    const target = rest.join(" ");
    if (!target) return "Usage: grep <pattern> <file>";
    const pattern = word.toLowerCase();
    const text = readFile(resolvePath(cwd, target));
    if (text === undefined) {
      return `grep: ${target}: No such file or directory`;
    }
    const matches = text
      .split("\n")
      .flatMap((line, index) =>
        line.toLowerCase().includes(pattern) ? `${index + 1}:${line}` : [],
      );
    return (
      matches.join("\n") || `grep: no matches for '${pattern}' in ${target}`
    );
  },
  open: (args, _, { openProject }) => {
    const id = args.join(" ").toLowerCase();
    if (!id) return "Usage: open <name>. Type 'ls projects' to see them.";
    const project = getMacProject(id);
    if (!project) {
      return readProject(id)
        ? `${id} has no app here. Type 'cat ${id}' to read about it.`
        : `Project not found: ${id}`;
    }
    openProject(project);
    return `Opening ${id}...`;
  },
  about: (_, __, { openApp }) => {
    openApp("about");
    return "Opening About...";
  },
  contact: (_, __, { openApp }) => {
    openApp("contact");
    return "Opening Contact...";
  },
  projects: () =>
    MAC_PROJECTS.map(({ id, name }) => `  • ${id} - ${name}`).join("\n"),
  whoami: () =>
    `${PROFILE.name}, ${PROFILE.role.toLowerCase()} in ${PROFILE.location}\n${PROFILE.education.studied}, ${PROFILE.education.school}`,
  neofetch: () => NEOFETCH,
  theme: (_, __, { toggleTheme }) => {
    toggleTheme();
    return "Theme toggled.";
  },
  changelog: () => CHANGELOG,
  sudo: (args) =>
    args.length > 0
      ? "[sudo] password for brian: \nNice try! But this is a portfolio, not a real terminal."
      : "Usage: sudo <command>",
  exit: () => "Use Cmd+W to close this window.",
  echo: (args) => args.join(" "),
};

/** Runs one line. `a && b` runs both. */
export function run(
  line: string,
  cwd: string,
  actions: TerminalActions,
): Required<Result> {
  const outputs: string[] = [];
  let place = cwd;
  for (const part of line.split("&&")) {
    const [name, ...args] = part.trim().split(/\s+/);
    if (!name) continue;
    const key = name.toLowerCase();
    const result = Object.hasOwn(COMMANDS, key)
      ? COMMANDS[key](args, place, actions)
      : `Command not found: ${name}. Type 'help' for options.`;
    const { output, cwd: moved } =
      typeof result === "string" ? { output: result, cwd: undefined } : result;
    if (output) outputs.push(output);
    place = moved ?? place;
  }
  return { output: outputs.join("\n"), cwd: place };
}

/** Everything the last word of a line could become, as whole lines. */
export function complete(
  line: string,
  cwd: string,
): { line: string; label: string }[] {
  const words = line.trimStart().split(/\s+/);
  const name = words[0].toLowerCase();
  if (words.length === 1) {
    return [...Object.keys(COMMANDS), "clear"]
      .filter((command) => command.startsWith(name))
      .map((label) => ({ line: `${label} `, label }));
  }
  const word = words.slice(1).join(" ");
  if (name === "open") {
    return PROJECT_IDS.filter((id) => id.startsWith(word.toLowerCase())).map(
      (label) => ({ line: `open ${label}`, label }),
    );
  }
  if (!["cd", "ls", "cat", "grep"].includes(name)) return [];
  const start = word.slice(0, word.lastIndexOf("/") + 1);
  return (listFolder(resolvePath(cwd, start)) ?? [])
    .filter((item) => item.startsWith(word.slice(start.length)))
    .map((label) => ({ line: `${name} ${start}${label}`, label }));
}
