import type { EXPERIENCES } from "@/content/profile";
import { Panel } from "./Panel";
import { Pill } from "./Pill";

/** Jobs, newest first. The first one is highlighted. */
export function Timeline({ jobs }: { jobs: typeof EXPERIENCES }) {
  return (
    <ol className="flex flex-col gap-[26px]">
      {jobs.map(({ role, org, period, detail }, index) => (
        <Panel
          as="li"
          key={`${role}, ${org}`}
          className="rise flex flex-wrap gap-x-8 gap-y-3 px-[clamp(24px,3vw,36px)] py-[30px]"
        >
          <div className="flex-[1_1_200px]">
            <Pill
              tone={index === 0 ? "sun" : "mist"}
              className="px-3.5 py-1.5 text-[15px]"
            >
              {period}
            </Pill>
          </div>
          <div className="flex min-w-0 flex-[3_1_300px] flex-col gap-2">
            <h3 className="text-[26px] leading-[1.2]">{role}</h3>
            <div className="text-[17px] font-semibold text-label">{org}</div>
            <p className="max-w-[38em] text-[17px]">{detail}</p>
          </div>
        </Panel>
      ))}
    </ol>
  );
}
