"use client";

import { PROFILE, PROFILE_CARD } from "@/content/profile";
import { useWindowStore } from "@/store/windowStore";

export function AboutApp() {
  const openApp = useWindowStore((s) => s.openApp);

  return (
    <div className="app-content flex h-full flex-col items-center justify-center overflow-y-auto px-5 py-4">
      <img
        src="/site/headshot.webp"
        alt={PROFILE.name}
        draggable={false}
        className="size-[132px] rounded-full object-cover object-[50%_32%]"
      />
      <h2 className="mt-3.5 text-[22px]/7 font-[650] tracking-[-0.02em]">
        {PROFILE.name}
      </h2>
      <p className="text-xs/[18px] text-foreground/60">{PROFILE.role}</p>
      <dl className="mt-[18px] grid grid-cols-[auto_auto] gap-x-3 gap-y-1.5 text-xs/[17px]">
        {PROFILE_CARD.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => openApp("contact")}
        className="mac-button mt-5"
      >
        Contact
      </button>
    </div>
  );
}
