export type ProjectType = "apps" | "research" | "academics";

/**
 * One project. The website list, the project page, next and previous links,
 * the sitemap, the Mac and the chatbot all read from this.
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
}
