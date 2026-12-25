"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { preload } from "react-dom";
import { Icon } from "@/components/site/Icon";
import { announceArrival } from "@/lib/macArrival";
import { PHONE_QUERY } from "@/lib/phone";
import { PhoneDialog } from "./PhoneDialog";
import { prepareMac } from "./prepareMac";
import { Zoom } from "./Zoom";

const MAC = "/mac";
/** The lid opening, as 14 pictures side by side. */
const LID = "/site/laptop-lid.webp";
/** The longest the page stays dark waiting for the zoom's picture. */
const MAX_WAIT_MS = 1200;

/** The mat under the laptop, in the laptop picture's own coordinates. */
const MAT =
  "M151 916Q95 861 208 838L927 691Q1040 668 1104 699L1511 891Q1575 921 1453 969L682 1274Q560 1322 504 1267Z";

const matches = (query: string) => window.matchMedia(query).matches;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The laptop on Home, on its dotted yellow mat. It opens as the page loads,
 * and it is the way into the Mac.
 */
export function LaptopHero() {
  const [zoom, setZoom] = useState<"off" | "loading" | "running">("off");
  const phoneDialog = useRef<HTMLDialogElement>(null);
  preload(LID, { as: "image" });

  // Going back from the Mac can bring this page back as it was left.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setZoom("off");
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const goNear = () => {
    if (!matches(PHONE_QUERY)) void prepareMac();
  };

  const stepInside = async (event: MouseEvent) => {
    if (matches(PHONE_QUERY)) {
      event.preventDefault();
      phoneDialog.current?.showModal();
      return;
    }
    // A new tab or window opens the Mac the long way, with its boot screen.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (matches("(prefers-reduced-motion: reduce)")) {
      announceArrival();
      return;
    }
    event.preventDefault();
    if (zoom !== "off") return;
    setZoom("loading");
    await Promise.race([prepareMac(), wait(MAX_WAIT_MS)]);
    setZoom("running");
  };

  // The Mac has its own root layout, so this is a full page load, not a Link.
  const door = {
    href: MAC,
    onPointerEnter: goNear,
    onFocus: goNear,
    onClick: stepInside,
  };

  return (
    <>
      <a
        {...door}
        aria-label="Step inside the laptop"
        className="relative -ml-[4%] block aspect-[1500/1314] w-[108%]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1500 1314"
          className="absolute inset-0 size-full overflow-visible"
        >
          <defs>
            <pattern
              id="mat-dots"
              width="26"
              height="26"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="6" cy="6" r="3.4" className="fill-navy" />
            </pattern>
          </defs>
          <path d={MAT} className="fill-sun" />
          <path d={MAT} fill="url(#mat-dots)" />
        </svg>
        <div className="absolute left-0 top-0 aspect-[1500/1204] w-full animate-bob">
          <div
            aria-hidden="true"
            className="laptop-lid absolute inset-0"
            style={{ backgroundImage: `url(${LID})` }}
          />
          <img
            src="/site/laptop.webp"
            alt=""
            width={1500}
            height={1204}
            fetchPriority="high"
            className="laptop-open absolute inset-0 size-full"
          />
        </div>
      </a>
      <a
        {...door}
        className="press flex min-h-[46px] animate-pop items-center gap-2.5 rounded-full border-2 border-navy bg-white px-5 py-2 text-[15px] font-semibold shadow-pill [animation-delay:1.5s] [animation-timing-function:cubic-bezier(0.34,1.6,0.64,1)]"
      >
        <Icon name="laptop" size={18} />
        Click the laptop to step inside
      </a>
      {zoom !== "off" && (
        <Zoom
          isReady={zoom === "running"}
          onEnd={() => {
            announceArrival();
            // The router would fetch the page once more before it leaves.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign(MAC);
          }}
        />
      )}
      <PhoneDialog ref={phoneDialog} />
    </>
  );
}
