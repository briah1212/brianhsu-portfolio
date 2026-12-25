"use client";

import Link from "next/link";
import { DESKTOP_ASSETS } from "@/components/mac/config/assets";
import { useWindowStore } from "@/store/windowStore";

export function HomeApp() {
  const openApp = useWindowStore((s) => s.openApp);

  return (
    <div className="app-content flex h-full flex-col items-center justify-center overflow-y-auto bg-[radial-gradient(ellipse_80%_240px_at_50%_-50px,rgba(90,200,250,0.12),transparent_55%)] p-6 text-center">
      <img
        src={DESKTOP_ASSETS.characterCoding}
        alt="Brian's character, in a blue hood, typing on a laptop"
        draggable={false}
        className="home-mascot h-[81px] w-auto"
      />
      <h1 className="mt-4 text-[32px] leading-[1.15] font-[650] tracking-[-0.03em]">
        Hi, I&apos;m{" "}
        <span className="bg-[linear-gradient(120deg,#38bdf8_0%,#a78bfa_55%,#f472b6_100%)] bg-clip-text text-transparent">
          Brian Hsu
        </span>
      </h1>
      <p className="mt-2.5 text-sm/[22px] text-foreground/75">
        Welcome to my desktop. Have a look around.
      </p>
      <div className="mt-[18px] flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => openApp("projects")}
          className="mac-button"
        >
          Open Projects
        </button>
        <Link
          href="/"
          prefetch={false}
          className="mac-button flex items-center"
        >
          Back to website
        </Link>
      </div>
    </div>
  );
}
