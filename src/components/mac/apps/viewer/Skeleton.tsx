"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { followDrag } from "./drag";
import { drawSkeleton, type Track } from "./drawSkeleton";

const FRAMES_PER_SECOND = 30;
/** A clear pose, for when it holds still. */
const STILL_FRAME = 60;
const TURN_PER_FRAME = 0.0022;

/** The frame to show: forward through the track, then back again. */
function getFrame(ms: number, length: number): number {
  const steps = ((ms / 1000) * FRAMES_PER_SECOND) % (2 * length - 2);
  return Math.floor(steps < length ? steps : 2 * length - 2 - steps);
}

/** The rat's 3D skeleton, moving. Dragging turns it. */
export function Skeleton({
  label,
  isPlaying,
}: {
  label: string;
  isPlaying: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const view = useRef({ yaw: 0.5, tilt: 0.42, isHeld: false });
  const isStill = useReducedMotion() ?? false;

  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    let isGone = false;
    void import("./track.json").then(({ default: data }) => {
      if (isGone) return;
      const track = data as unknown as Track;
      const start = performance.now();
      frame = requestAnimationFrame(function draw(now) {
        frame = requestAnimationFrame(draw);
        if (!ref.current) return;
        if (!isStill && !view.current.isHeld)
          view.current.yaw += TURN_PER_FRAME;
        const at = isStill
          ? STILL_FRAME
          : getFrame(Math.max(0, now - start), track.length);
        drawSkeleton(ref.current, track[at], view.current);
      });
    });
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
    };
  }, [isPlaying, isStill]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        const { yaw, tilt } = view.current;
        view.current.isHeld = true;
        followDrag(
          event,
          (dx, dy) => {
            view.current.yaw = yaw - dx * 0.009;
            view.current.tilt = Math.max(
              0.08,
              Math.min(1.45, tilt + dy * 0.006),
            );
          },
          () => {
            view.current.isHeld = false;
          },
        );
      }}
      className="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
    />
  );
}
