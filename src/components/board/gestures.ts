import type { BoardMotion } from "./boardMotion";

interface GestureOptions {
  /** The small map, while it is on screen. */
  map: () => HTMLElement | null;
  /** Turns a point on the small map into a point on the board. */
  fromMap: (x: number, y: number) => [x: number, y: number];
  onDrag: (dragged: boolean) => void;
}

/** Safari's trackpad pinch, which other browsers send as Ctrl and scroll. */
interface SafariGestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

const MAP_PADDING = 12;
/** Moving less than this is a click, not a drag. */
const DRAG_START = 5;

type Point = { x: number; y: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) || 1;

/**
 * Mouse, touch, trackpad and wheel on an open board. Returns a function that
 * stops listening.
 */
export function listenForGestures(
  viewport: HTMLElement,
  motion: BoardMotion,
  { map, fromMap, onDrag }: GestureOptions,
): () => void {
  const pointers = new Map<number, Point>();
  let onMap = false;
  let moved = 0;
  /** What the last press landed on. A captured pointer changes the target. */
  let pressed: EventTarget | null = null;
  let safariScale = 1;

  function moveToMapPoint(event: PointerEvent) {
    const rect = map()?.getBoundingClientRect();
    if (!rect) return;
    motion.centerOn(
      ...fromMap(
        event.clientX - rect.left - MAP_PADDING,
        event.clientY - rect.top - MAP_PADDING,
      ),
    );
  }

  function onPointerDown(event: PointerEvent) {
    onDrag(false);
    pressed = event.target;
    if (!motion.ready || (event.pointerType === "mouse" && event.button > 1)) {
      return;
    }
    if (event.target instanceof Node && map()?.contains(event.target)) {
      onMap = true;
      viewport.setPointerCapture(event.pointerId);
      moveToMapPoint(event);
      return;
    }
    if (
      event.target instanceof Element &&
      event.target.closest("[data-board-controls]")
    ) {
      return;
    }
    moved = 0;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function onPointerMove(event: PointerEvent) {
    if (event.buttons === 0) {
      // Let go somewhere we could not see, like in a right-click menu.
      onPointerEnd(event);
      return;
    }
    if (onMap) {
      moveToMapPoint(event);
      return;
    }
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const dx = now.x - before.x;
    const dy = now.y - before.y;

    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      onDrag(true);
      motion.zoomNow(
        { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 },
        distance(now, other) / distance(before, other),
      );
      motion.panBy(dx / 2, dy / 2);
    } else {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < DRAG_START) return;
      if (!viewport.hasAttribute("data-dragging")) {
        viewport.setAttribute("data-dragging", "");
        viewport.setPointerCapture(event.pointerId);
        onDrag(true);
      }
      motion.panBy(dx, dy);
    }
    pointers.set(event.pointerId, now);
  }

  function onPointerEnd(event: PointerEvent) {
    onMap = false;
    pointers.delete(event.pointerId);
    if (pointers.size === 0) viewport.removeAttribute("data-dragging");
  }

  function onWheel(event: WheelEvent) {
    if (viewport.dataset.board === "closed") return;
    event.preventDefault();
    if (!motion.ready) return;
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 32 : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    if (event.ctrlKey || event.metaKey) {
      const amount = Math.max(-60, Math.min(60, dy));
      motion.zoomNow(
        { x: event.clientX, y: event.clientY },
        Math.exp(-amount * 0.01),
      );
    } else if (event.shiftKey && !dx) {
      motion.panBy(-dy, 0);
    } else {
      motion.panBy(-dx, -dy);
    }
  }

  function onDoubleClick(event: MouseEvent) {
    const isTaken =
      pressed instanceof Element &&
      pressed.closest("[data-board-controls], [data-go-to-frame]");
    if (motion.ready && !isTaken) {
      motion.zoomTo({ x: event.clientX, y: event.clientY }, 1.8);
    }
  }

  function onSafariGesture(event: Event) {
    if (viewport.dataset.board === "closed") return;
    event.preventDefault();
    // Touch screens send this too, but the pointers above already cover them.
    if (!motion.ready || pointers.size > 0) return;
    const { scale, clientX, clientY } = event as SafariGestureEvent;
    if (event.type !== "gesturestart") {
      motion.zoomNow({ x: clientX, y: clientY }, scale / safariScale);
    }
    safariScale = scale;
  }

  const controller = new AbortController();
  const { signal } = controller;
  viewport.addEventListener("pointerdown", onPointerDown, { signal });
  viewport.addEventListener("pointermove", onPointerMove, { signal });
  viewport.addEventListener("pointerup", onPointerEnd, { signal });
  viewport.addEventListener("pointercancel", onPointerEnd, { signal });
  viewport.addEventListener("dblclick", onDoubleClick, { signal });
  viewport.addEventListener("wheel", onWheel, { signal, passive: false });
  for (const type of ["gesturestart", "gesturechange"]) {
    viewport.addEventListener(type, onSafariGesture, {
      signal,
      passive: false,
    });
  }
  return () => controller.abort();
}
