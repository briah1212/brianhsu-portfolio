export type ProjectType = "apps" | "research" | "academics";

/** The folders on the Mac's desktop. */
export type MacFolder =
  | "academics"
  | "work"
  | "research"
  | "systems"
  | "personal";

/** The projects you can try on the Mac. Each is an app in src/components/mac. */
export type MacDemo = "nudge" | "docket" | "clipboard" | "rat" | "brain";

/** The one short file in a class folder on the Mac. */
export interface ClassNote {
  /** Its name, ending in .md. */
  file: string;
  text: string;
}

/**
 * Where a project is on the Mac. `id` is what you type in Terminal to open it.
 * A demo opens its app. A class is a folder with a note in it.
 */
export type MacEntry = { folder: MacFolder; name: string } & (
  | { id: MacDemo }
  | { id: string; note: ClassNote }
);

/**
 * One project. The website list, the project page, next and previous links and
 * the chatbot all read from this.
 */
export interface Project {
  /** The address: /projects/<slug>. Also the name of its folder in public/projects. */
  slug: string;
  title: string;
  type: ProjectType;
  /** As shown: "2026" or "2024-26". */
  year: string;
  /** One sentence, shown on the card and under the page title. */
  summary: string;
  tags: readonly string[];
  facts: { role: string; when: string; with: string; builtWith: string };
  /** Class pages: the projects in the course. */
  parts?: readonly { title: string; body: string }[];
  /** Two to four numbered sections. */
  sections: readonly { title: string; body: string }[];
  /** 16:10 picture. The alt text says what it shows. */
  cover: { src: string; alt: string };
  /** Puts it on the Mac. */
  mac?: MacEntry;
}
