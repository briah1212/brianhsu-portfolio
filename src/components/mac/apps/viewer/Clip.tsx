"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/** Part of a video, over and over. With reduced motion it waits to be played. */
export function Clip({
  src,
  from,
  to,
  label,
  isPlaying,
}: {
  src: string;
  /** Seconds. */
  from: number;
  to: number;
  label: string;
  isPlaying: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const isStill = useReducedMotion() ?? false;

  useEffect(() => {
    const video = ref.current;
    if (!video || !isPlaying) return;
    video.currentTime = from;
    // Refused play leaves the first frame, which is fine too.
    if (!isStill) void video.play().catch(() => {});

    let frame = requestAnimationFrame(function loop() {
      if (video.currentTime >= to) video.currentTime = from;
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(frame);
      video.pause();
    };
  }, [isPlaying, isStill, from, to]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      playsInline
      preload="auto"
      controls={isStill}
      aria-label={label}
      className="absolute inset-0 size-full object-contain"
    />
  );
}
