import type { Project } from "@/content/projects";
import { Panel } from "./Panel";

/** Class pages: a card for each project in the course. */
export function PartsList({ parts }: { parts: NonNullable<Project["parts"]> }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-[30px] leading-[1.2]">The projects</h2>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] gap-6">
        {parts.map(({ title, body }, index) => (
          <Panel
            as="li"
            key={title}
            className="flex flex-col gap-2.5 px-7 pb-[30px] pt-[26px]"
          >
            <span className="text-[14px] font-semibold text-label">
              Project {index + 1}
            </span>
            <h3 className="text-[23px] leading-[1.2]">{title}</h3>
            <p className="text-[16px]">{body}</p>
          </Panel>
        ))}
      </ol>
    </section>
  );
}
