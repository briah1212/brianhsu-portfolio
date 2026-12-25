import type { Project } from "@/content/projects";
import { Panel } from "./Panel";

/** Role, when, with and built with. */
export function FactsBar({ facts }: { facts: Project["facts"] }) {
  const rows = [
    ["Role", facts.role],
    ["When", facts.when],
    ["With", facts.with],
    ["Built with", facts.builtWith],
  ];
  return (
    <Panel>
      <dl className="flex flex-wrap gap-6 px-9 py-8">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-[1_1_160px] flex-col gap-1.5">
            <dt className="text-[14px] font-semibold text-label">{label}</dt>
            <dd className="text-[17px] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
