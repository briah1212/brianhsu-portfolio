"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/site/Icon";
import { BoardControls } from "./BoardControls";
import { BoardMotion } from "./boardMotion";
import { listenForGestures } from "./gestures";
import type { Rect } from "./layout";

export interface BoardSection extends Rect {
  title: string;
}

interface BoardViewerProps {
  /** The project's name, shown next to Close. */
  name: string;
  bounds: Rect;
  sections: readonly BoardSection[];
  /** The board itself, already drawn by the server. */
  children: React.ReactNode;
}

/** The page shows the second section, "How it works" on most boards. */
const PAGE_SECTION = 1;
const MAP_WIDTH = 196;
const ZOOM_STEP = 1.3;
/** Screen pixels an arrow key moves the board. */
const KEY_STEP = 120;
const KEY_DIRECTIONS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

const grow = (
  { x, y, width, height }: Rect,
  [left, top, right, bottom]: readonly [number, number, number, number],
): Rect => ({
  x: x - left,
  y: y - top,
  width: width + left + right,
  height: height + top + bottom,
});

export function BoardViewer({
  name,
  bounds: tightBounds,
  sections,
  children,
}: BoardViewerProps) {
  /** "closing" keeps the full board drawn while it shrinks back. */
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  /** Which section is in view. Null is the whole board. */
  const [section, setSection] = useState<number | null>(null);
  const [scale, setScale] = useState(1);

  const slotRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const motionRef = useRef<BoardMotion | null>(null);
  /** True right after a drag, so letting go over a title is not a click. */
  const draggedRef = useRef(false);

  const isOpen = phase === "open";
  const bounds = grow(tightBounds, [30, 20, 30, 30]);
  const mapScale = MAP_WIDTH / tightBounds.width;
  const pageSection = sections[PAGE_SECTION];

  useLayoutEffect(() => {
    const [slot, viewport, world] = [
      slotRef.current,
      viewportRef.current,
      worldRef.current,
    ];
    if (!slot || !viewport || !world) return;
    const motion = new BoardMotion({
      slot,
      viewport,
      world,
      bounds: grow(tightBounds, [30, 20, 30, 30]),
      pageFrame: sections[PAGE_SECTION],
      mapScale: MAP_WIDTH / tightBounds.width,
      onScale: setScale,
    });
    motionRef.current = motion;
    const stopListening = listenForGestures(viewport, motion, {
      map: () => mapRef.current,
      fromMap: (x, y) => [bounds.x + x / mapScale, bounds.y + y / mapScale],
      onDrag: (dragged) => {
        draggedRef.current = dragged;
      },
    });
    return () => {
      stopListening();
      motion.destroy();
      motionRef.current = null;
    };
    // The board never changes after the page is built.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close takes the focus once it is there, and gives it back at the end.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (phase === "closed" && wasOpen.current) {
      openRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = phase !== "closed";
  }, [phase]);

  function open() {
    setSection(null);
    setPhase("open");
    motionRef.current?.open(() =>
      closeRef.current?.focus({ preventScroll: true }),
    );
  }

  function close() {
    if (!motionRef.current?.ready) return;
    setPhase("closing");
    motionRef.current.close(() => setPhase("closed"));
  }

  function goTo(index: number | null) {
    if (!motionRef.current?.ready) return;
    setSection(index);
    if (index === null) motionRef.current.showAll();
    else
      motionRef.current.showSection(grow(sections[index], [20, 122, 20, 28]));
  }

  /** Before the first section and after the last one comes the whole board. */
  function step(by: 1 | -1) {
    const count = sections.length + 1;
    const next = ((section ?? -1) + 1 + by + count) % count;
    goTo(next === 0 ? null : next - 1);
  }

  function onBoardClick(event: MouseEvent) {
    const title = (event.target as Element).closest<HTMLElement>(
      "[data-go-to-frame]",
    );
    if (title && !draggedRef.current) goTo(Number(title.dataset.goToFrame));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const motion = motionRef.current;
    if (!isOpen || !motion?.ready) return;
    const direction = KEY_DIRECTIONS[event.key];
    if (direction) motion.nudge(...direction);
    else if (event.key === "Escape") close();
    else if (event.key === "Tab") keepFocusInside(event);
    else if (event.metaKey || event.ctrlKey || event.altKey) return;
    else if (event.key === "+" || event.key === "=") motion.zoomBy(ZOOM_STEP);
    else if (event.key === "-") motion.zoomBy(1 / ZOOM_STEP);
    else if (event.key === "0") goTo(null);
    else return;
    event.preventDefault();
  }

  return (
    <div
      ref={slotRef}
      className="relative aspect-[16/10] min-h-[300px] w-full rounded-panel border-2 border-navy bg-mist shadow-panel"
    >
      <div
        ref={viewportRef}
        data-board={phase}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        {...(phase !== "closed" && {
          role: "dialog",
          "aria-modal": true,
          "aria-label": `${name} board`,
        })}
        className="board absolute left-0 top-0 size-full overflow-hidden rounded-[22px] bg-mist"
      >
        <div
          ref={worldRef}
          inert={!isOpen}
          onClick={onBoardClick}
          className="absolute left-0 top-0 size-0 origin-top-left"
          style={{
            // On the page only one section shows, even when a neighbor would fit.
            clipPath:
              phase === "closed"
                ? clipTo(grow(pageSection, [60, 130, 60, 60]))
                : undefined,
          }}
        >
          {children}
        </div>

        {phase === "closed" && (
          <button
            ref={openRef}
            type="button"
            onClick={open}
            aria-label={`Open the ${name} board full screen`}
            className="board-open absolute inset-0 flex cursor-zoom-in items-start justify-end rounded-[22px] px-[18px] py-3.5"
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border-2 border-navy bg-sun px-5 py-3 text-[16px] font-semibold shadow-pill">
              <Icon name="expand" size={18} />
              Open the board
            </span>
          </button>
        )}

        {isOpen && (
          <BoardControls
            name={name}
            sections={sections}
            section={section}
            scale={scale}
            map={{ bounds: tightBounds, scale: mapScale, width: MAP_WIDTH }}
            mapRef={mapRef}
            closeRef={closeRef}
            lensRef={(lens) => {
              if (motionRef.current) motionRef.current.lens = lens;
            }}
            onClose={close}
            onGoTo={goTo}
            onStep={step}
            onZoom={(direction) =>
              motionRef.current?.zoomBy(ZOOM_STEP ** direction)
            }
          />
        )}
      </div>
    </div>
  );
}

const clipTo = ({ x, y, width, height }: Rect) =>
  `polygon(${[
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ]
    .map(([left, top]) => `${left}px ${top}px`)
    .join(", ")})`;

/** Tab goes around the board's own controls while it covers the page. */
function keepFocusInside(event: KeyboardEvent<HTMLElement>) {
  const buttons = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      "[data-board-controls] button",
    ),
  ].filter((button) => button.offsetParent);
  const at = buttons.indexOf(document.activeElement as HTMLElement);
  const next = at + (event.shiftKey ? -1 : 1);
  buttons[(next + buttons.length) % buttons.length]?.focus({
    preventScroll: true,
  });
}
