"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Peeker, PeekerHands } from "@/components/site/home/Peeker";
import { Icon } from "@/components/site/Icon";
import {
  announceArrival,
  getSavedTheme,
  MAC_PATH,
  recallMac,
} from "@/lib/macArrival";
import { PHONE_QUERY } from "@/lib/phone";
import { Curtain } from "./Curtain";
import type { Dive, LaptopScreen } from "./dive";
import { announceEntry } from "./entry";
import { LockScreen } from "./LockScreen";
import { MAT_DOTS, MAT_PATH } from "./mat";
import { PhoneDialog } from "./PhoneDialog";
import { prepareMac } from "./prepareMac";

/** The longest a click waits for the dive's pictures. */
const MAX_WAIT_MS = 1200;
/** After this long without the lid's pictures, it goes from closed to open. */
const MAX_LID_WAIT_MS = 4000;
/** One clear pixel, so nothing is downloaded that would not be seen. */
const NO_PICTURE =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
/** The lid is open by then. */
const SETTLES_AFTER_MS = 1800;
/** How long the dive stays up while the Mac loads. */
const GIVE_UP_MS = 20_000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** How the open laptop is shown, whatever is on its screen. */
const OPEN_PICTURE = {
  width: 1500,
  height: 1204,
  sizes: "(min-width: 1080px) 640px, 100vw",
  quality: 90,
};

const matches = (query: string) => window.matchMedia(query).matches;
const wait = (ms: number) =>
  new Promise<null>((resolve) => setTimeout(() => resolve(null), ms));

/** Locked, until someone has been in the Mac. Then its desktop shows. */
function getScreen(): LaptopScreen {
  const theme = getSavedTheme() ?? "dark";
  const layout = recallMac();
  return layout
    ? { kind: "desktop", theme, layout }
    : { kind: "locked", theme };
}

/** Null when the dive can't be had, or not in time. */
async function getDive() {
  const load = async () => {
    const { prepareDive, startDive } = await import("./dive");
    const ready = await prepareDive(getScreen());
    return ready && { ready, startDive };
  };
  return Promise.race([load().catch(() => null), wait(MAX_WAIT_MS)]);
}

/**
 * The laptop on Home, on its dotted yellow mat. It opens as the page loads,
 * and it is the way into the Mac.
 */
export function LaptopHero() {
  const [entry, setEntry] = useState<
    "none" | "loading" | "diving" | "fading" | "leaving"
  >("none");
  const [lid, setLid] = useState<"closed" | "opening" | "open">("closed");
  const lidPictures = useRef<HTMLImageElement>(null);
  const openPicture = useRef<HTMLImageElement>(null);
  const laptop = useRef<HTMLDivElement>(null);
  const dive = useRef<Dive>(null);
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

  const stopEntering = () => {
    dive.current?.cancel();
    dive.current = null;
    setEntry("none");
  };

  // Once the page has settled, the dive does what is slow and downloads
  // nothing. The rest waits until someone goes near the laptop.
  useEffect(() => {
    if (lid === "closed" || matches(PHONE_QUERY) || matches(REDUCED_MOTION)) {
      return;
    }
    const timer = setTimeout(
      () => void import("./dive").then(({ warmUp }) => warmUp()),
      SETTLES_AFTER_MS,
    );
    return () => clearTimeout(timer);
  }, [lid]);

  // Going back from the Mac can bring this page back as it was left.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      stopEntering();
      const { kind, theme } = getScreen();
      if (kind === "desktop") document.documentElement.dataset.laptop = theme;
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      dive.current?.cancel();
    };
  }, []);

  // Nothing else on the page moves meanwhile.
  useEffect(() => {
    if (entry === "none") return;
    announceEntry(true);
    return () => announceEntry(false);
  }, [entry]);

  // Still here after a while: the Mac can't be reached, so show Home again.
  useEffect(() => {
    if (entry !== "leaving") return;
    const timer = setTimeout(() => {
      // Or it could still pull someone away from Home later.
      window.stop();
      stopEntering();
    }, GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [entry]);

  const goNear = () => {
    if (entry !== "none" || matches(PHONE_QUERY)) return;
    prepareMac();
    if (!matches(REDUCED_MOTION)) void getDive();
  };

  const leave = (desktop: string | null = null) => {
    announceArrival(desktop);
    window.location.assign(MAC_PATH);
    setEntry("leaving");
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
    if (entry !== "none") return;
    setEntry("loading");
    prepareMac();
    const way = await getDive();
    dive.current =
      way && laptop.current
        ? way.startDive(way.ready, laptop.current, leave)
        : null;
    setEntry(dive.current ? "diving" : "fading");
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
        data-home="laptop"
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
              width={MAT_DOTS.gap}
              height={MAT_DOTS.gap}
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx={MAT_DOTS.from}
                cy={MAT_DOTS.from}
                r={MAT_DOTS.radius}
                className="fill-navy"
              />
            </pattern>
          </defs>
          <path d={MAT_PATH} className="fill-sun" />
          <path d={MAT_PATH} fill="url(#mat-dots)" />
        </svg>
        <div
          ref={laptop}
          data-home="picture"
          data-lid={lid}
          className="absolute left-0 top-0 aspect-[1500/1204] w-full animate-bob"
        >
          <Peeker />
          {/* Small, so the laptop is there at once. The lid takes over from it. */}
          {lid === "closed" && (
            <picture>
              <source media={REDUCED_MOTION} srcSet={NO_PICTURE} />
              <img
                src="/site/laptop-closed.webp"
                alt=""
                fetchPriority="high"
                className="laptop-closed laptop-first absolute inset-0 size-full"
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
                className={`laptop-lid laptop-first ${waits} absolute inset-0 size-full object-cover`}
              />
            </picture>
          )}
          <Image
            ref={openPicture}
            {...OPEN_PICTURE}
            alt=""
            src="/site/laptop-locked.webp"
            loading="eager"
            className={`laptop-first ${lid === "open" ? "" : "laptop-open"} ${waits} absolute inset-0 size-full`}
          />
          <LockScreen className={`laptop-first ${waits}`} />
          {/* For who comes back. Hidden and lazy, so nobody else loads them. */}
          {(["dark", "light"] as const).map((theme) => (
            <Image
              key={theme}
              {...OPEN_PICTURE}
              alt=""
              src={
                theme === "dark"
                  ? "/site/laptop.webp"
                  : "/site/laptop-light.webp"
              }
              loading="lazy"
              className={`laptop-again-${theme} absolute inset-0 size-full`}
            />
          ))}
          <PeekerHands />
        </div>
      </a>
      <a
        {...door}
        data-home="step"
        className="press flex min-h-[46px] animate-pop items-center gap-2.5 rounded-full border-2 border-navy bg-white px-5 py-2 text-[15px] font-semibold shadow-pill [animation-delay:1.5s] [animation-timing-function:cubic-bezier(0.34,1.6,0.64,1)]"
      >
        <Icon name="laptop" size={18} />
        Click the laptop to step inside
      </a>
      {entry === "fading" && <Curtain onClosed={() => leave()} />}
      <PhoneDialog ref={phoneDialog} />
    </>
  );
}
