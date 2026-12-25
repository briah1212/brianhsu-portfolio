"use client";

import {
  RESIZE_CORNER,
  RESIZE_CURSORS,
  RESIZE_EDGE,
  type ResizeDirection,
  type ResizeRect,
  computeResizedWindow,
} from "./resizeUtils";

interface WindowResizeHandlesProps {
  /** Where the window is before the resize. */
  rect: ResizeRect;
  dockArea: number;
  onStart: () => void;
  onResize: (rect: ResizeRect) => void;
  onEnd: () => void;
}

const HANDLES: {
  dir: ResizeDirection;
  className: string;
  style: React.CSSProperties;
}[] = [
  {
    dir: "nw",
    className: "resize-corner resize-nw",
    style: { top: 0, left: 0, width: RESIZE_CORNER, height: RESIZE_CORNER },
  },
  {
    dir: "ne",
    className: "resize-corner resize-ne",
    style: { top: 0, right: 0, width: RESIZE_CORNER, height: RESIZE_CORNER },
  },
  {
    dir: "sw",
    className: "resize-corner resize-sw",
    style: { bottom: 0, left: 0, width: RESIZE_CORNER, height: RESIZE_CORNER },
  },
  {
    dir: "se",
    className: "resize-corner resize-se",
    style: { bottom: 0, right: 0, width: RESIZE_CORNER, height: RESIZE_CORNER },
  },
  {
    dir: "n",
    className: "resize-edge resize-n",
    style: {
      top: 0,
      left: RESIZE_CORNER,
      right: RESIZE_CORNER,
      height: RESIZE_EDGE,
    },
  },
  {
    dir: "s",
    className: "resize-edge resize-s",
    style: {
      bottom: 0,
      left: RESIZE_CORNER,
      right: RESIZE_CORNER,
      height: RESIZE_EDGE,
    },
  },
  {
    dir: "w",
    className: "resize-edge resize-w",
    style: {
      top: RESIZE_CORNER,
      bottom: RESIZE_CORNER,
      left: 0,
      width: RESIZE_EDGE,
    },
  },
  {
    dir: "e",
    className: "resize-edge resize-e",
    style: {
      top: RESIZE_CORNER,
      bottom: RESIZE_CORNER,
      right: 0,
      width: RESIZE_EDGE,
    },
  },
];

/** Keeps the arrow, and nothing selected, wherever the pointer goes. */
function holdCursor(cursor: string) {
  document.body.style.cursor = cursor;
  document.body.style.userSelect = cursor && "none";
}

export function WindowResizeHandles({
  rect: { x, y, width, height },
  dockArea,
  onStart,
  onResize,
  onEnd,
}: WindowResizeHandlesProps) {
  const startResize = (direction: ResizeDirection, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onStart();
    const pointerStart = { x: e.clientX, y: e.clientY };
    holdCursor(RESIZE_CURSORS[direction]);

    const onPointerMove = (ev: PointerEvent) =>
      onResize(
        computeResizedWindow({
          direction,
          start: { x, y, width, height },
          dx: ev.clientX - pointerStart.x,
          dy: ev.clientY - pointerStart.y,
          viewportWidth: globalThis.innerWidth,
          viewportHeight: globalThis.innerHeight,
          dockArea,
        }),
      );

    const onPointerUp = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      holdCursor("");
      onEnd();
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
  };

  return (
    <div className="resize-handles" aria-hidden>
      {HANDLES.map(({ dir, className, style }) => (
        <div
          key={dir}
          className={className}
          style={{ ...style, cursor: RESIZE_CURSORS[dir] }}
          onPointerDown={(e) => startResize(dir, e)}
        />
      ))}
    </div>
  );
}
