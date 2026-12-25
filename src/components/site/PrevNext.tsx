import type { Project } from "@/content/projects";
import { Button } from "./Button";

interface PrevNextProps {
  previous: Project;
  next: Project;
}

export function PrevNext({ previous, next }: PrevNextProps) {
  return (
    <nav
      aria-label="More projects"
      className="flex flex-wrap justify-between gap-4"
    >
      <Button href={`/projects/${previous.slug}`} tone="plain" icon="back">
        {previous.title}
      </Button>
      <Button href={`/projects/${next.slug}`}>{next.title}</Button>
    </nav>
  );
}
