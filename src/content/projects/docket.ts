import type { Project } from "./types";

export const docket: Project = {
  slug: "docket",
  title: "Docket",
  type: "apps",
  year: "2026",
  summary:
    "A to-do board for a plain text file that my AI agents and I both edit.",
  tags: ["React", "TypeScript", "Python"],
  facts: {
    role: "Design, build and testing",
    when: "2026",
    with: "On my own, with AI coding agents",
    builtWith: "React, TypeScript, Python",
  },
  sections: [
    {
      title: "What it was",
      body: "My to-do list is a text file, because my AI agents can read and edit it like any other file. For me it was a wall of text.",
    },
    {
      title: "What I did",
      body: "Docket shows the file as a board and a calendar. The file is still the only copy, because a separate database would get out of date. If an agent changes a line while I'm dragging it, Docket cancels my change and refreshes.",
    },
    {
      title: "How it turned out",
      body: "I plan my days in it. The columns are You, Agent and On hold, so I can see whose turn it is. In the calendar my agents get their own lane, because several of them can run at the same time and I can only do one thing.",
    },
  ],
  cover: {
    src: "/projects/docket/cover.webp",
    alt: "A plain text to-do file leading to the Docket board",
  },
  mac: { id: "docket", folder: "personal", name: "Docket" },
};
