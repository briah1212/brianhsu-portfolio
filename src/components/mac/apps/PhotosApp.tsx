"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PHOTOS } from "@/components/mac/config/photos";

const wrap = (index: number) => (index + PHOTOS.length) % PHOTOS.length;

function Viewer({
  index,
  onShow,
  onClose,
}: {
  index: number;
  onShow: (index: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { title, src } = PHOTOS[index];
  const previous = () => onShow(wrap(index - 1));
  const next = () => onShow(wrap(index + 1));

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") next();
        else if (event.key === "ArrowLeft") previous();
        else if (event.key === "Escape") onClose();
      }}
      className="relative h-full bg-black text-white outline-none"
    >
      <img
        src={src}
        alt={title}
        draggable={false}
        className="absolute top-12 left-17 h-[calc(100%-100px)] w-[calc(100%-136px)] object-contain"
      />
      <button
        type="button"
        onClick={onClose}
        className="absolute top-2.5 left-3 flex min-h-7 items-center gap-1 rounded-[7px] bg-white/14 pr-3 pl-2 text-[13px] hover:bg-white/24"
      >
        <ChevronLeft size={14} strokeWidth={2.4} aria-hidden />
        All Photos
      </button>
      <button
        type="button"
        onClick={previous}
        aria-label="Previous photo"
        className="viewer-arrow left-3.5"
      >
        <ChevronLeft size={22} strokeWidth={2.4} aria-hidden />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next photo"
        className="viewer-arrow right-3.5"
      >
        <ChevronRight size={22} strokeWidth={2.4} aria-hidden />
      </button>
      <p
        aria-live="polite"
        className="absolute inset-x-0 bottom-4 text-center text-[13px]/5"
      >
        {title}
      </p>
    </div>
  );
}

export function PhotosApp() {
  const [open, setOpen] = useState<number | null>(null);
  const lastOpen = useRef<HTMLButtonElement>(null);
  const [cameFrom, setCameFrom] = useState<number | null>(null);

  // Back in the grid, the keyboard is where it was.
  useEffect(() => {
    if (open === null) lastOpen.current?.focus({ preventScroll: true });
  }, [open]);

  if (open !== null) {
    return (
      <Viewer
        index={open}
        onShow={setOpen}
        onClose={() => {
          setCameFrom(open);
          setOpen(null);
        }}
      />
    );
  }

  return (
    <div className="app-content h-full overflow-y-auto p-4">
      <h2 className="text-lg/7 font-semibold">All Photos</h2>
      <p className="text-xs/4 text-foreground/60">{PHOTOS.length} items</p>
      <ul className="mt-4 grid grid-cols-3 gap-3">
        {PHOTOS.map(({ title, src, fit, position, background }, index) => (
          <li key={src} className="flex">
            <button
              ref={index === cameFrom ? lastOpen : undefined}
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`Open ${title}`}
              className="relative aspect-4/3 w-full overflow-hidden rounded-lg hover:brightness-108"
              style={{ background }}
            >
              <img
                src={src}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full"
                style={{ objectFit: fit, objectPosition: position }}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
