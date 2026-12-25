import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { projectLabel } from "@/content/projects/labels";
import { Pill } from "./Pill";

const CARD =
  "lift rounded-panel border-2 border-navy shadow-panel overflow-hidden";

/** Picture on top. Used on Home. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`${CARD} flex grow flex-col bg-mist`}
    >
      <Image
        src={project.cover.src}
        alt={project.cover.alt}
        width={1600}
        height={1000}
        sizes="(min-width: 1080px) 360px, (min-width: 700px) 50vw, 100vw"
        quality={90}
        className="aspect-[16/10] w-full border-b-2 border-navy object-cover"
      />
      <div className="flex flex-col gap-3 px-7 pb-[34px] pt-[26px]">
        <div className="text-[14px] font-semibold text-label">
          {projectLabel(project)}
        </div>
        <h3 className="text-[26px]">{project.title}</h3>
        <p className="text-[16px]">{project.summary}</p>
      </div>
    </Link>
  );
}

/** Picture beside the text, with tags. Used on Projects. */
export function ProjectRow({
  project,
  eager,
}: {
  project: Project;
  eager?: boolean;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`${CARD} flex flex-wrap bg-white`}
    >
      <div className="flex min-w-0 flex-[1.15_1_300px]">
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          width={1600}
          height={1000}
          sizes="(min-width: 1200px) 480px, (min-width: 700px) 45vw, 100vw"
          quality={90}
          preload={eager}
          className="aspect-[16/10] h-full w-full object-cover"
        />
      </div>
      {/* The outline between picture and text: left when side by side, top when stacked. */}
      <div className="flex min-w-0 flex-[1.6_1_300px] flex-col justify-center gap-3.5 px-10 py-9 shadow-[-2px_0_0_var(--color-navy),0_-2px_0_var(--color-navy)]">
        <div className="text-[14px] font-semibold text-label">
          {projectLabel(project)}
        </div>
        <h2 className="text-[32px] leading-[1.15]">{project.title}</h2>
        <p className="max-w-[34em] text-[17px]">{project.summary}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          {project.tags.map((tag) => (
            <Pill key={tag} className="px-[13px] py-[5px] text-[14px]">
              {tag}
            </Pill>
          ))}
        </div>
      </div>
    </Link>
  );
}
