import type { Metadata } from "next";
import { Container } from "@/components/site/Container";
import { ProjectRow } from "@/components/site/ProjectCard";
import { ProjectFilter } from "@/components/site/ProjectFilter";
import { PROJECTS } from "@/content/projects";

const INTRO =
  "Apps I built, research from two labs at Michigan, and class projects. Each page has a board you can open and move around.";

export const metadata: Metadata = { title: "Projects", description: INTRO };

export default function ProjectsPage() {
  return (
    <Container className="flex flex-col gap-11 pb-24 pt-10">
      <div className="flex flex-col gap-5">
        <h1 className="animate-pop text-[clamp(44px,6vw,72px)]">Projects</h1>
        <p className="max-w-[38em] animate-pop text-[19px] [animation-delay:80ms]">
          {INTRO}
        </p>
      </div>
      <ProjectFilter
        items={PROJECTS.map((project, index) => ({
          type: project.type,
          slug: project.slug,
          card: <ProjectRow project={project} eager={index === 0} />,
        }))}
      />
    </Container>
  );
}
