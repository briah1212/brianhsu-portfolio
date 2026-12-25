"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components/site/Icon";
import { announceArrival, MAC_PATH } from "@/lib/macArrival";
import { PHONE_QUERY } from "@/lib/phone";
import { PhoneDialog } from "./PhoneDialog";
import { prepareMac } from "./prepareMac";
import { Zoom } from "./Zoom";

/** The lid opening, as 14 pictures side by side. */
const LID = "/site/laptop-lid.webp";
/** The longest the page stays dark waiting for the zoom's picture. */
const MAX_WAIT_MS = 1200;
/** After this long without the lid's pictures, the laptop is just open. */
const MAX_LID_WAIT_MS = 4000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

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
  const [lid, setLid] = useState<"closed" | "opening" | "open">("closed");
  const phoneDialog = useRef<HTMLDialogElement>(null);

  // The lid waits for its pictures, or it would open unseen.
  useEffect(() => {
    if (matches(REDUCED_MOTION)) return;
    let isGone = false;
    const pictures = new Image();
    pictures.src = LID;
    const settle = (next: "opening" | "open") => {
      if (!isGone) setLid((now) => (now === "closed" ? next : now));
    };
    pictures.decode().then(
      () => settle("opening"),
      () => settle("open"),
    );
    const timer = setTimeout(() => settle("open"), MAX_LID_WAIT_MS);
    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  }, []);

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
    if (matches(REDUCED_MOTION)) {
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
    href: MAC_PATH,
    onPointerEnter: goNear,
    onFocus: goNear,
    onClick: stepInside,
  };

  const waits = lid === "closed" ? "laptop-waits" : "";

  return (
    <>
      <link
        rel="preload"
        as="image"
        href={LID}
        media="(prefers-reduced-motion: no-preference)"
      />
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
          {lid !== "open" && (
            <div
              aria-hidden="true"
              className={`laptop-lid ${waits} absolute inset-0 motion-reduce:hidden`}
              style={{ backgroundImage: `url(${LID})` }}
            />
          )}
          <img
            src="/site/laptop.webp"
            alt=""
            width={1500}
            height={1204}
            fetchPriority="high"
            className={`${lid === "open" ? "" : "laptop-open"} ${waits} absolute inset-0 size-full`}
          />
        </div>
      </a>
      <a
        {...door}
        className={`${waits} press flex min-h-[46px] animate-pop items-center gap-2.5 rounded-full border-2 border-navy bg-white px-5 py-2 text-[15px] font-semibold shadow-pill [animation-delay:1.5s] [animation-timing-function:cubic-bezier(0.34,1.6,0.64,1)]`}
      >
        <Icon name="laptop" size={18} />
        Click the laptop to step inside
      </a>
      {zoom !== "off" && (
        <Zoom
          isReady={zoom === "running"}
          onEnd={() => {
            announceArrival();
            window.location.assign(MAC_PATH);
          }}
        />
      )}
      <PhoneDialog ref={phoneDialog} />
    </>
  );
}
