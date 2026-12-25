import type { Project } from "./types";

export const clipboardManager: Project = {
  slug: "clipboard-manager",
  title: "Clipboard manager",
  type: "apps",
  year: "2026",
  summary:
    "A Mac app that keeps the last 1,000 things I copied. I press a shortcut and a number to paste one.",
  tags: ["Swift", "SwiftUI", "SwiftData"],
  facts: {
    role: "Design, build and testing",
    when: "2026",
    with: "Independent project",
    builtWith: "Swift, SwiftUI, SwiftData",
  },
  sections: [
    {
      title: "What it was",
      body: "A Mac only keeps the last thing you copied. I wanted the last thousand, without an account or sync.",
    },
    {
      title: "What I did",
      body: "I press Cmd+Shift+V, then a number, and it pastes. There's also a full history window with search, filters and AI search. At first the number keys did nothing in the picker, because they went to the app behind it. macOS doesn't let a borderless floating window take key presses by default, so I changed that.",
    },
    {
      title: "How it turned out",
      body: "I use it every day and it's been super useful. I like building solutions for my own problems. With 300 screenshots saved it got slow, so I moved images out of the database: opening it went from 2.8 s to 0.02 s, and each key in search from 9.4 s to 0.03 s.",
    },
  ],
  cover: {
    src: "/projects/clipboard-manager/cover.webp",
    alt: "The clipboard picker over the full history window, with the shortcut keys",
  },
  mac: { id: "clipboard", folder: "personal", name: "Clipboard Manager" },
};
