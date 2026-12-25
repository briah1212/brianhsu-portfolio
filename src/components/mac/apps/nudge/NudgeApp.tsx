"use client";

import { useEffect, useRef, useState } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { SCREEN_SIZE, SCREENS, type ScreenId } from "./screens";

const SCREEN_IDS = Object.keys(SCREENS) as ScreenId[];
const HINT_AFTER_MS = 3500;
const FLASH_MS = 700;

const x = (px: number) => `${(px / SCREEN_SIZE.width) * 100}%`;
const y = (px: number) => `${(px / SCREEN_SIZE.height) * 100}%`;

/** The routes screen slides in from the right, and back out. Others fade. */
function getMotion(id: ScreenId, screen: ScreenId, last: ScreenId | null) {
  const isShown = id === screen;
  const isPush = screen === "trip" || (last === "trip" && screen === "home");
  // Where a screen waits: the routes on the right, Home a bit to the left.
  const rest = { trip: "100%", home: screen === "trip" ? "-25%" : "0" };
  return {
    opacity: isShown || (isPush && id === last) ? 1 : 0,
    transform: `translateX(${isShown || !(id in rest) ? "0" : rest[id as keyof typeof rest]})`,
    transition: isPush
      ? "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
      : isShown || id === last
        ? "opacity 0.22s"
        : "none",
  };
}

/** The real app's screens on a phone. Pressing goes through a ride. */
export function NudgeApp() {
  const [{ screen, last }, setPlace] = useState<{
    screen: ScreenId;
    last: ScreenId | null;
  }>({ screen: "home", last: null });
  const [isFlashing, setIsFlashing] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const { alert } = SCREENS[screen];
    if (!alert) return;
    const id = `nudge-${screen}`;
    const { notify, dismiss } = useNotificationStore.getState();
    notify({ id, appId: "nudge", ...alert });
    return () => dismiss(id);
  }, [screen]);

  // Left alone for a moment, it shows where to press.
  useEffect(() => {
    const timer = setTimeout(() => setIsIdle(true), HINT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [screen]);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const goTo = (to: ScreenId) => {
    setPlace({ screen: to, last: screen });
    setIsFlashing(false);
    setIsIdle(false);
  };

  const showSpots = () => {
    clearTimeout(flashTimer.current);
    setIsFlashing(true);
    flashTimer.current = setTimeout(() => setIsFlashing(false), FLASH_MS);
  };

  return (
    <div className="@container-size flex size-full items-center justify-center">
      <div className="nudge-phone" onClick={showSpots}>
        <div className="relative size-full overflow-hidden rounded-[38px] bg-[#0c0c12]">
          {SCREEN_IDS.map((id) => (
            <img
              key={id}
              src={`/mac/nudge/${id}.webp`}
              alt={id === screen ? SCREENS[id].alt : ""}
              aria-hidden={id !== screen}
              draggable={false}
              className="absolute inset-0 size-full motion-reduce:transition-none!"
              style={getMotion(id, screen, last)}
            />
          ))}
          {SCREENS[screen].spots.map(({ area, label, to }, index) => (
            <button
              key={`${screen}-${label}`}
              type="button"
              aria-label={label}
              onClick={(event) => {
                event.stopPropagation();
                goTo(to);
              }}
              className={`nudge-spot ${isFlashing ? "nudge-spot-flash" : ""} ${
                isIdle && !isFlashing && index === 0 ? "nudge-spot-hint" : ""
              }`}
              style={{
                left: x(area[0]),
                top: y(area[1]),
                width: x(area[2]),
                height: y(area[3]),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
