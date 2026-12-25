"use client";

import { useState } from "react";
import { followDrag } from "./drag";

/** The slices sit in one picture, six to a row. These are its pixels. */
const SHEET = { width: 972, columns: 6, stepX: 149, stepY: 149.4 };
const FIRST = { x: 1, y: 35 };
const SLICE_SIZE = 133;
const LAST_SLICE = 22;
const PX_PER_SLICE = 18;

const percent = (px: number) => `${(px / SLICE_SIZE) * 100}%`;
const clamp = (slice: number) => Math.max(0, Math.min(LAST_SLICE, slice));

/** One slice of a brain scan. Dragging goes up and down through the head. */
export function ScanSlices({ src, label }: { src: string; label: string }) {
  const [slice, setSlice] = useState(11);
  const column = slice % SHEET.columns;
  const row = Math.floor(slice / SHEET.columns);

  return (
    <div
      onPointerDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        followDrag(event, (dx) =>
          setSlice(clamp(slice + Math.round(dx / PX_PER_SLICE))),
        );
      }}
      className="@container-size absolute inset-0 flex cursor-ew-resize touch-none items-center justify-center"
    >
      <div
        role="img"
        aria-label={label}
        className="relative aspect-square w-[min(88cqh,88cqw)] overflow-hidden"
      >
        <img
          src={src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute h-auto max-w-none [image-rendering:pixelated]"
          style={{
            left: percent(-(column * SHEET.stepX + FIRST.x)),
            top: percent(-(row * SHEET.stepY + FIRST.y)),
            width: percent(SHEET.width),
          }}
        />
      </div>
      <input
        type="range"
        aria-label="Slice"
        min={0}
        max={LAST_SLICE}
        value={slice}
        onChange={(event) => setSlice(Number(event.target.value))}
        className="absolute bottom-1.5 left-1/2 h-6 w-[min(320px,60%)] -translate-x-1/2 accent-[#0a84ff]"
      />
    </div>
  );
}
