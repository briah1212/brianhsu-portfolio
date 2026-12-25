import {
  boardOrigin,
  type Camera,
  clampCamera,
  easeInOut,
  fitCamera,
  freeArea,
  mixCameras,
  pageCamera,
  sectionCamera,
  type Size,
  zoomAt,
} from "./camera";
import type { Rect } from "./layout";

/** Screen boxes the viewer grows between: left, top, width, height, radius. */
type ScreenBox = [number, number, number, number, number];

interface BoardMotionOptions {
  /** Holds the board's place on the page. */
  slot: HTMLElement;
  /** The window onto the board. Full screen while open. */
  viewport: HTMLElement;
  /** The board itself. */
  world: HTMLElement;
  /** Everything there is to see. */
  bounds: Rect;
  /** The frame shown on the page. */
  pageFrame: Rect;
  /** The small map: the point in its top left corner, and its scale. */
  map: { x: number; y: number; scale: number };
  /** Called shortly after the scale stops changing. */
  onScale: (scale: number) => void;
}

const OPEN_MS = 850;
const CLOSE_MS = 650;
const SECTION_MS = 700;
const DOT_GAP = 34;
/** The page's outline is 2px, so the window sits just inside it. */
const PAGE_BORDER = 2;
const PAGE_RADIUS = 22;

/**
 * Moves the board. This runs on every frame of a drag or a zoom, so it writes
 * styles directly and React only hears about the result.
 */
export class BoardMotion {
  /** The box on the small map that shows what is on screen. */
  lens: HTMLElement | null = null;
  private camera: Camera = { x: 0, y: 0, scale: 0.3, offsetX: 0, offsetY: 0 };
  private isOpen = false;
  /** Opening or closing: ignore everything else. */
  private busy = false;
  private wholeBoard = true;
  private animation = 0;
  private scaleTimer = 0;
  private resizeObserver: ResizeObserver;

  constructor(private readonly options: BoardMotionOptions) {
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(options.viewport);
    this.set(pageCamera(this.size(), options.pageFrame));
  }

  destroy() {
    this.resizeObserver.disconnect();
    cancelAnimationFrame(this.animation);
    clearTimeout(this.scaleTimer);
    document.documentElement.style.overflow = "";
  }

  get ready() {
    return this.isOpen && !this.busy;
  }

  open() {
    if (this.busy || this.isOpen) return;
    this.busy = true;
    this.isOpen = true;
    this.wholeBoard = true;
    const { viewport, bounds } = this.options;
    const from = this.pageBox();
    const to = this.screenBox();
    viewport.style.position = "fixed";
    viewport.style.zIndex = "60";
    this.setBox(from, to, 0);
    document.documentElement.style.overflow = "hidden";
    this.glide(fitCamera(windowSize(), bounds), OPEN_MS, {
      onStep: (progress) => this.setBox(from, to, progress),
      onDone: () => {
        this.busy = false;
        viewport.style.width = "100%";
        viewport.style.height = "100%";
        // Again, in case the window changed size on the way.
        this.set(fitCamera(windowSize(), bounds));
      },
    });
  }

  close(onDone: () => void) {
    if (!this.ready) return;
    this.busy = true;
    const { viewport, pageFrame } = this.options;
    const from = this.screenBox();
    // Measured with the page's scrollbar back, as it will be at the end.
    document.documentElement.style.overflow = "";
    const to = this.pageBox();
    document.documentElement.style.overflow = "hidden";
    const target = pageCamera({ width: to[2], height: to[3] }, pageFrame);
    this.glide(target, CLOSE_MS, {
      onStep: (progress) => this.setBox(from, to, progress),
      onDone: () => {
        for (const name of [
          "position",
          "z-index",
          "left",
          "top",
          "width",
          "height",
          "border-radius",
        ]) {
          viewport.style.removeProperty(name);
        }
        document.documentElement.style.overflow = "";
        this.busy = false;
        this.isOpen = false;
        this.set(pageCamera(this.size(), pageFrame));
        onDone();
      },
    });
  }

  showAll() {
    if (!this.ready) return;
    this.wholeBoard = true;
    this.glide(fitCamera(windowSize(), this.options.bounds), SECTION_MS);
  }

  showSection(area: Rect) {
    if (!this.ready) return;
    this.wholeBoard = false;
    this.glide(sectionCamera(windowSize(), area), SECTION_MS);
  }

  /** Zooms in or out around the middle of the free area. */
  zoomBy(factor: number) {
    if (!this.ready) return;
    const { width, height } = this.size();
    const { offsetX, offsetY } = this.camera;
    this.zoomTo({ x: width / 2 + offsetX, y: height / 2 + offsetY }, factor);
  }

  zoomTo(pointer: { x: number; y: number }, factor: number) {
    if (!this.ready) return;
    this.wholeBoard = false;
    this.glide(zoomAt(this.camera, this.size(), pointer, factor), 260);
  }

  /** Follows a pinch or a scroll wheel, with no easing. */
  zoomNow(pointer: { x: number; y: number }, factor: number) {
    if (!this.ready) return;
    this.stop();
    this.set(zoomAt(this.camera, this.size(), pointer, factor));
  }

  /** Moves the board by screen pixels. */
  panBy(dx: number, dy: number) {
    if (!this.ready) return;
    this.stop();
    const { scale } = this.camera;
    this.set({
      ...this.camera,
      x: this.camera.x - dx / scale,
      y: this.camera.y - dy / scale,
    });
  }

  /** An arrow key: a short, smooth step. */
  nudge(dx: number, dy: number) {
    if (!this.ready) return;
    this.wholeBoard = false;
    const { scale } = this.camera;
    this.glide(
      {
        ...this.camera,
        x: this.camera.x + dx / scale,
        y: this.camera.y + dy / scale,
      },
      160,
    );
  }

  /** Puts a point of the board in the middle. Used by the small map. */
  centerOn(x: number, y: number) {
    if (!this.ready) return;
    this.stop();
    this.set({ ...this.camera, x, y });
  }

  private stop() {
    cancelAnimationFrame(this.animation);
    this.wholeBoard = false;
  }

  private onResize() {
    if (this.busy) return;
    if (!this.isOpen) {
      this.set(pageCamera(this.size(), this.options.pageFrame));
    } else if (this.wholeBoard) {
      this.set(fitCamera(windowSize(), this.options.bounds));
    } else {
      const { offsetX, offsetY } = freeArea(windowSize());
      this.set({ ...this.camera, offsetX, offsetY });
    }
  }

  private size(): Size {
    const { clientWidth: width, clientHeight: height } = this.options.viewport;
    return { width, height };
  }

  private pageBox(): ScreenBox {
    const { left, top, width, height } =
      this.options.slot.getBoundingClientRect();
    return [
      left + PAGE_BORDER,
      top + PAGE_BORDER,
      width - 2 * PAGE_BORDER,
      height - 2 * PAGE_BORDER,
      PAGE_RADIUS,
    ];
  }

  private screenBox(): ScreenBox {
    const { width, height } = windowSize();
    return [0, 0, width, height, 0];
  }

  private setBox(from: ScreenBox, to: ScreenBox, progress: number) {
    const [left, top, width, height, radius] = from.map(
      (value, index) => `${value + (to[index] - value) * progress}px`,
    );
    Object.assign(this.options.viewport.style, {
      left,
      top,
      width,
      height,
      borderRadius: radius,
    });
  }

  private set(next: Camera) {
    const { viewport, world, bounds, map } = this.options;
    const size = this.size();
    this.camera = clampCamera(next, bounds);
    const { scale } = this.camera;
    const { left, top } = boardOrigin(this.camera, size);
    world.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;

    // The dots move with the board, and never get closer than 16px.
    let gap = DOT_GAP * scale;
    while (gap < 16) gap *= 2;
    viewport.style.backgroundSize = `${gap}px ${gap}px`;
    viewport.style.backgroundPosition = `${left}px ${top}px`;

    if (this.lens) {
      const x = (-left / scale - map.x) * map.scale;
      const y = (-top / scale - map.y) * map.scale;
      this.lens.style.width = `${Math.max(8, (size.width / scale) * map.scale)}px`;
      this.lens.style.height = `${Math.max(8, (size.height / scale) * map.scale)}px`;
      this.lens.style.transform = `translate(${x}px, ${y}px)`;
    }

    clearTimeout(this.scaleTimer);
    this.scaleTimer = window.setTimeout(
      () => this.options.onScale(this.camera.scale),
      90,
    );
  }

  private glide(
    target: Camera,
    duration: number,
    {
      onStep,
      onDone,
    }: { onStep?: (progress: number) => void; onDone?: () => void } = {},
  ) {
    cancelAnimationFrame(this.animation);
    const from = this.camera;
    const to = clampCamera(target, this.options.bounds);
    const step = (progress: number) => {
      onStep?.(progress);
      this.set(mixCameras(from, to, progress));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      step(1);
      onDone?.();
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const time = Math.min(1, Math.max(0, now - start) / duration);
      step(easeInOut(time));
      if (time < 1) this.animation = requestAnimationFrame(tick);
      else onDone?.();
    };
    this.animation = requestAnimationFrame(tick);
  }
}

const windowSize = (): Size => ({
  width: window.innerWidth,
  height: window.innerHeight,
});
