"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface Slide {
  caption: string;
  hint?: string;
  /** What fills it. It only moves while `isPlaying`. */
  render: (isPlaying: boolean) => ReactNode;
}

const ARROW = "viewer-arrow top-[calc(50%-50px)]! transition-opacity";

/** Pictures, videos and things to drag, one at a time on black. */
export function MediaViewer({
  slides,
  isPaused,
  captionHeight,
}: {
  slides: readonly Slide[];
  isPaused: boolean;
  captionHeight: number;
}) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { caption, hint } = slides[index];
  const isFirst = index === 0;
  const isLast = index === slides.length - 1;

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  const goTo = (next: number) => {
    setIndex(Math.max(0, Math.min(slides.length - 1, next)));
    // An arrow that just faded away can't keep the keyboard.
    ref.current?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={ref}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        if (event.key === "ArrowRight") goTo(index + 1);
        else if (event.key === "ArrowLeft") goTo(index - 1);
      }}
      className="relative size-full overflow-hidden bg-black text-white outline-none"
    >
      {slides.map(({ caption: key, render }, i) => (
        <div
          key={key}
          inert={i !== index}
          className={`absolute inset-x-0 top-0 transition-opacity duration-600 motion-reduce:transition-none ${
            i === index ? "" : "opacity-0"
          }`}
          style={{ bottom: captionHeight }}
        >
          {render(i === index && !isPaused)}
        </div>
      ))}
      <button
        type="button"
        onClick={() => goTo(index - 1)}
        aria-label="Previous"
        disabled={isFirst}
        className={`${ARROW} left-3.5 ${isFirst ? "opacity-0" : ""}`}
      >
        <ChevronLeft size={22} strokeWidth={2.2} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => goTo(index + 1)}
        aria-label="Next"
        disabled={isLast}
        className={`${ARROW} right-3.5 ${isLast ? "opacity-0" : ""}`}
      >
        <ChevronRight size={22} strokeWidth={2.2} aria-hidden />
      </button>
      <div
        className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center gap-1"
        style={{ height: captionHeight }}
      >
        <p
          aria-live="polite"
          className="max-w-180 px-4 text-center text-sm/5 text-balance text-white/92"
        >
          {caption}
        </p>
        {hint && (
          <p className="px-4 text-center text-xs/4 text-white/68">{hint}</p>
        )}
        <div className="flex">
          {slides.map(({ caption: key }, i) => (
            <button
              key={key}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${i + 1} of ${slides.length}`}
              aria-current={i === index}
              className="flex h-5 w-6 items-center justify-center"
            >
              <span
                className={`size-[7px] rounded-full transition-colors duration-300 ${
                  i === index ? "bg-white" : "bg-white/36"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Picture({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="absolute top-4 left-17 h-[calc(100%-24px)] w-[calc(100%-136px)] object-contain"
    />
  );
}
