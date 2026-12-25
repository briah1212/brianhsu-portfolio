import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Board } from "@/components/board/Board";
import { Container } from "@/components/site/Container";
import { Eyebrow } from "@/components/site/Eyebrow";
import { FactsBar } from "@/components/site/FactsBar";
import { Icon } from "@/components/site/Icon";
import { NumberedSection } from "@/components/site/NumberedSection";
import { PartsList } from "@/components/site/PartsList";
import { PrevNext } from "@/components/site/PrevNext";
import { BOARDS } from "@/content/boards";
import { getNeighbors, getProject, PROJECTS } from "@/content/projects";
import { projectLabel } from "@/content/projects/labels";
import { getShareImage, pageMetadata } from "@/lib/siteMetadata";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata({
    path: `/projects/${project.slug}`,
    title: project.title,
    description: project.summary,
    shareImage: { src: getShareImage(project.slug), alt: project.cover.alt },
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const board = BOARDS[project.slug];

  return (
    <Container className="flex flex-col gap-12 pb-24 pt-7">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2.5 self-start py-3 text-[16px] font-semibold underline"
      >
        <Icon name="back" size={18} />
        All projects
      </Link>

      <header className="flex flex-col gap-5">
        <Eyebrow>{projectLabel(project)}</Eyebrow>
        <h1 className="animate-pop text-[clamp(44px,6vw,72px)]">
          {project.title}
        </h1>
        <p className="max-w-[36em] animate-pop text-[21px] [animation-delay:80ms]">
          {project.summary}
        </p>
      </header>

      {board ? (
        <Board name={project.title} spec={board} />
      ) : (
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          width={1600}
          height={1000}
          sizes="(min-width: 1200px) 1136px, 100vw"
          quality={90}
          preload
          className="aspect-[16/10] w-full rounded-panel border-2 border-navy object-cover shadow-panel"
        />
      )}

      <FactsBar facts={project.facts} />
      {project.parts && <PartsList parts={project.parts} />}

      <div className="flex flex-col gap-[26px]">
        {project.sections.map(({ title, body }, index) => (
          <NumberedSection key={title} number={index + 1} title={title}>
            {body}
          </NumberedSection>
        ))}
      </div>

      <PrevNext {...getNeighbors(project.slug)} />
    </Container>
  );
}
