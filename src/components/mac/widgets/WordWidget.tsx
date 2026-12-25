import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useNow } from "./useNow";
import { WORDS } from "./words";

const DAY_MS = 24 * 60 * 60 * 1000;

export function WordWidget() {
  const now = useNow();
  const [skipped, setSkipped] = useState(0);
  const day = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS,
  );
  const { word, kind, meaning, example } =
    WORDS[(day + skipped) % WORDS.length];

  return (
    <section
      aria-label="Word of the day"
      data-part="word"
      data-live
      className="widget widget-glass col-span-2 px-3.5 py-[11px]"
    >
      <div className="flex items-center justify-between text-(--menu-bar-fg-muted)">
        <p className="text-[11px]/4 font-semibold">Word of the day</p>
        <button
          type="button"
          onClick={() => setSkipped((count) => count + 1)}
          aria-label="Another word"
          className="-my-1 -mr-1.5 flex size-6 items-center justify-center rounded-full hover:bg-(--menu-bar-hover)"
        >
          <ChevronRight size={14} strokeWidth={2.4} aria-hidden />
        </button>
      </div>
      <div aria-live="polite">
        <p className="mt-0.5">
          <span className="text-xl/[26px] font-[650] tracking-[-0.02em]">
            {word}
          </span>
          <span className="ml-[7px] text-[11px] text-(--menu-bar-fg-muted)">
            {kind}
          </span>
        </p>
        <p className="mt-px text-[13px]/[17px]">{meaning}</p>
        <p className="mt-1 text-[11px]/[15px] text-(--menu-bar-fg-muted)">
          {example}
        </p>
      </div>
    </section>
  );
}
