"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PROJECT_TYPE_LABELS } from "@/content/projects/labels";
import type { ProjectType } from "@/content/projects/types";

interface FilterItem {
  type: ProjectType;
  slug: string;
  card: React.ReactNode;
}

const TYPES = Object.keys(PROJECT_TYPE_LABELS) as ProjectType[];

const CHOICES: readonly { type: ProjectType | null; label: string }[] = [
  { type: null, label: "All" },
  ...TYPES.map((type) => ({ type, label: PROJECT_TYPE_LABELS[type] })),
];

/**
 * The filter buttons and the list below them. The choice is part of the
 * address (/projects?type=research), so it can be shared and survives Back.
 * The page itself is static HTML with every project in it.
 */
export function ProjectFilter({ items }: { items: readonly FilterItem[] }) {
  const [active, setActive] = useState<ProjectType | null>(null);

  return (
    <>
      <Suspense>
        <TypeFromAddress onChange={setActive} />
      </Suspense>
      <div
        role="group"
        aria-label="Filter projects"
        className="flex animate-pop flex-wrap gap-x-2.5 gap-y-3.5 [animation-delay:160ms]"
      >
        {CHOICES.map(({ type, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={type === active}
            onClick={() => {
              if (type === active) return;
              const address = type ? `/projects?type=${type}` : "/projects";
              window.history.pushState(null, "", address);
            }}
            className={`press min-h-[46px] rounded-full border-2 border-navy px-5 text-[15px] font-semibold shadow-pill ${
              type === active ? "bg-navy text-white" : "bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-10">
        {items
          .filter((item) => active === null || item.type === active)
          .map((item) => (
            <li key={item.slug} className="animate-pop">
              {item.card}
            </li>
          ))}
      </ul>
    </>
  );
}

/**
 * Reading the address on a static page only works in the browser, inside
 * Suspense. Keeping it apart from the list means the list never remounts.
 */
function TypeFromAddress({
  onChange,
}: {
  onChange: (type: ProjectType | null) => void;
}) {
  const param = useSearchParams().get("type");
  useEffect(() => {
    onChange(TYPES.find((type) => type === param) ?? null);
  }, [param, onChange]);
  return null;
}
