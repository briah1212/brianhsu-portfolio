"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components/site/Icon";
import { announceArrival, MAC_PATH } from "@/lib/macArrival";
import { PHONE_QUERY } from "@/lib/phone";
import { PhoneDialog } from "./PhoneDialog";
import { prepareMac, prepareZoom } from "./prepareMac";
import { Zoom } from "./Zoom";

/** The longest the page stays dark waiting for the zoom's picture. */
const MAX_WAIT_MS = 1200;
/** After this long without the lid's pictures, it goes from closed to open. */
const MAX_LID_WAIT_MS = 4000;
/** One clear pixel, so nothing is downloaded that would not be seen. */
const NO_PICTURE =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
/** How long the zoom stays up while the Mac loads. */
const GIVE_UP_MS = 20_000;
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
  const [zoom, setZoom] = useState<"off" | "loading" | "running" | "leaving">(
    "off",
  );
  const [lid, setLid] = useState<"closed" | "opening" | "open">("closed");
  const lidPictures = useRef<HTMLImageElement>(null);
  const openPicture = useRef<HTMLImageElement>(null);
  const phoneDialog = useRef<HTMLDialogElement>(null);

  // The lid waits for its pictures, or it would open unseen.
  useEffect(() => {
    if (matches(REDUCED_MOTION)) return;
    let isGone = false;
    const settle = (next: "opening" | "open") => {
      if (!isGone) setLid((now) => (now === "closed" ? next : now));
    };
    // The open laptop has to be there too, for the lid to end on.
    const isOpenReady = openPicture.current?.decode().catch(() => {});
    const showOpen = () => void isOpenReady?.then(() => settle("open"));
    Promise.all([lidPictures.current?.decode(), isOpenReady]).then(
      () => settle("opening"),
      showOpen,
    );
    const timer = setTimeout(showOpen, MAX_LID_WAIT_MS);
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

  // Still here after a while: the Mac can't be reached, so show Home again.
  useEffect(() => {
    if (zoom !== "leaving") return;
    const timer = setTimeout(() => {
      // Or it could still pull someone away from Home later.
      window.stop();
      setZoom("off");
    }, GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [zoom]);

  const goNear = () => {
    if (matches(PHONE_QUERY)) return;
    prepareMac();
    if (!matches(REDUCED_MOTION)) void prepareZoom();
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
    prepareMac();
    await Promise.race([prepareZoom(), wait(MAX_WAIT_MS)]);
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
          {/* Small, so the laptop is there at once. The lid takes over from it. */}
          {lid === "closed" && (
            <picture>
              <source media={REDUCED_MOTION} srcSet={NO_PICTURE} />
              <img
                src="/site/laptop-closed.webp"
                alt=""
                fetchPriority="high"
                className="laptop-closed absolute inset-0 size-full"
              />
            </picture>
          )}
          {/* 14 pictures side by side. CSS shows one at a time. */}
          {lid !== "open" && (
            <picture>
              <source media={REDUCED_MOTION} srcSet={NO_PICTURE} />
              <source
                media="(width < 700px)"
                srcSet="/site/laptop-lid-small.webp"
              />
              <img
                ref={lidPictures}
                src="/site/laptop-lid.webp"
                alt=""
                className={`laptop-lid ${waits} absolute inset-0 size-full object-cover`}
              />
            </picture>
          )}
          <Image
            ref={openPicture}
            src="/site/laptop.webp"
            alt=""
            width={1500}
            height={1204}
            sizes="(min-width: 1080px) 640px, 100vw"
            quality={90}
            loading="eager"
            className={`${lid === "open" ? "" : "laptop-open"} ${waits} absolute inset-0 size-full`}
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
          isReady={zoom !== "loading"}
          onEnd={() => {
            announceArrival();
            window.location.assign(MAC_PATH);
            setZoom("leaving");
          }}
        />
      )}
      <PhoneDialog ref={phoneDialog} />
    </>
  );
}
