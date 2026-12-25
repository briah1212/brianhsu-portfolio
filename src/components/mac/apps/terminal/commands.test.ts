import { describe, expect, it, vi } from "vitest";
import { MAC_PROJECTS } from "@/components/mac/config/categories";
import { complete, run } from "./commands";
import { FILES, HOME, type Node } from "./files";

const actions = {
  openApp: vi.fn(),
  openFolder: vi.fn(),
  openProject: vi.fn(),
  toggleTheme: vi.fn(),
};
const type = (line: string, cwd = HOME) => run(line, cwd, actions);

describe("terminal", () => {
  it.each(MAC_PROJECTS)("lists $id and opens it", (project) => {
    expect(type("ls projects").output).toContain(
      `${project.id} - ${project.name}`,
    );
    expect(type(`open ${project.id}`).output).toBe(`Opening ${project.id}...`);
    expect(actions.openProject).toHaveBeenLastCalledWith(project);
  });

  it("moves around the files and reads them", () => {
    expect(type("cd ../../portfolio/personal").cwd).toBe("/portfolio/personal");
    expect(type("cat nudge/README.md", "/portfolio/personal").output).toContain(
      "# Nudge",
    );
    expect(type("cat nudge", "/home/brian").output).toContain("# Nudge");
    expect(type("cat ~/resume.txt", "/").output).toContain("## Experience");
    expect(type("cd nowhere").output).toMatch(/no such file/);
    expect(type("cd resume.txt").output).toMatch(/not a directory/);
    expect(type("ls /portfolio/research").output).toContain("rat/");
  });

  it("runs the example from help", () => {
    const { output, cwd } = type("cd /portfolio/work && ls");
    expect(output).toBe("README.md");
    expect(cwd).toBe("/portfolio/work");
  });

  it("opens a desktop folder and goes there", () => {
    expect(type("cd Academics")).toEqual({
      cwd: "/portfolio/academics",
      output: expect.stringContaining("(2 items)"),
    });
    expect(actions.openFolder).toHaveBeenCalledWith("academics");
  });

  it("searches", () => {
    expect(type("find NUDGE", "/").output).toBe("/portfolio/personal/nudge");
    expect(type("grep python skills.txt").output).toMatch(/^\d+:Python$/);
  });

  it("says so when there is no such command", () => {
    expect(type("constructor").output).toMatch(/Command not found/);
  });

  it("completes commands, paths and projects", () => {
    const lines = (line: string) =>
      complete(line, HOME).map((option) => option.line);
    expect(lines("neo")).toEqual(["neofetch "]);
    expect(lines("cd /port")).toEqual(["cd /portfolio"]);
    expect(lines("cat re")).toEqual(["cat resume.txt"]);
    expect(lines("open cl")).toEqual(["open clipboard"]);
  });

  it("has no unfinished or unwanted text in its files", () => {
    const texts = (node: Node): string[] =>
      typeof node === "string" ? [node] : Object.values(node).flatMap(texts);
    const all = [...texts(FILES), type("neofetch").output, type("help").output];
    expect(all.join("\n")).not.toMatch(/undefined|\[object|\u2014|20 minutes/);
  });
});
