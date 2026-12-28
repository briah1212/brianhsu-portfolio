import { LAPTOP_ENTRY } from "@/components/site/laptop/entry";

/** The cab, as the runner needs to know it. Pixels, from the street's left. */
export interface Cab {
  x: number;
  width: number;
  /** How fast it drives left, in pixels a second. */
  speed: number;
  /** 1 as someone lands on it, then down to 0. */
  bounce: number;
  /** How high its top line is, `along` from 0 at its front to 1. */
  roofAt: (along: number) => number;
}

type Listener<E> = (event: E) => void;

/** What the parts of Home's street share, and how they clean up. */
export interface Life {
  /** The page's top down to the foot of the hero. Everything is placed on it. */
  stage: HTMLElement;
  hero: HTMLElement;
  /** Less motion: things are there, and stay still. */
  isCalm: boolean;
  pointer: { x: number; y: number; movedAt: number; isMouse: boolean };
  cab: Cab | null;
  /** The little guy is out on the street, so he is not behind the laptop. */
  isRunnerOut: boolean;
  onStop: (undo: () => void) => void;
  on: <E extends Event>(
    target: EventTarget,
    type: string,
    listener: Listener<E>,
    options?: AddEventListenerOptions,
  ) => void;
  after: (ms: number, run: () => void) => () => void;
  /** Every frame while `near` is on screen, with the seconds since the last. */
  loop: (near: Element, step: (seconds: number, now: number) => void) => void;
  /** Now, and whenever something on the hero changes size. */
  onLayout: (lay: () => void) => void;
  /** A speech bubble, its tip at this point of `parent`. */
  say: (
    parent: Element,
    text: string,
    x: number,
    y: number,
    ms: number,
  ) => void;
  stop: () => void;
}

/** A slow frame counts as this long, so that nothing jumps. */
const LONGEST_STEP = 0.04;

/** Finds a part of Home by its `data-home` name. */
export function find<E extends Element = HTMLElement>(name: string): E {
  const element = document.querySelector<E>(`[data-home="${name}"]`);
  if (!element) throw new Error(`Home has no "${name}"`);
  return element;
}

export function createLife(): Life {
  const undos = new Set<() => void>();
  const stage = find("stage");
  const hero = find("hero");
  let isEntering = false;

  const life: Life = {
    stage,
    hero,
    isCalm: matchMedia("(prefers-reduced-motion: reduce)").matches,
    pointer: { x: -9999, y: -9999, movedAt: 0, isMouse: true },
    cab: null,
    isRunnerOut: false,

    onStop: (undo) => void undos.add(undo),

    on(target, type, listener, options) {
      target.addEventListener(type, listener as EventListener, options);
      undos.add(() =>
        target.removeEventListener(type, listener as EventListener, options),
      );
    },

    after(ms, run) {
      const cancel = () => {
        clearTimeout(timer);
        undos.delete(cancel);
      };
      const timer = setTimeout(() => {
        undos.delete(cancel);
        run();
      }, ms);
      undos.add(cancel);
      return cancel;
    },

    loop(near, step) {
      let frame = 0;
      let last = 0;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const seconds = Math.max(0.001, (now - last) / 1000);
        last = now;
        // The way into the laptop needs the whole computer.
        if (!isEntering) step(Math.min(LONGEST_STEP, seconds), now);
      };
      const observer = new IntersectionObserver((entries) => {
        cancelAnimationFrame(frame);
        // The last one is how it is now.
        if (!entries.at(-1)?.isIntersecting) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      });
      observer.observe(near);
      undos.add(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    },

    onLayout(lay) {
      const observer = new ResizeObserver(lay);
      const words = find("words");
      const menu = document.querySelector("header");
      for (const part of [hero, menu, ...words.children]) {
        if (part) observer.observe(part);
      }
      undos.add(() => observer.disconnect());
      lay();
    },

    say(parent, text, x, y, ms) {
      parent.querySelector(":scope > .home-say")?.remove();
      const bubble = document.createElement("div");
      bubble.className = "home-say";
      bubble.textContent = text;
      Object.assign(bubble.style, { left: `${x}px`, top: `${y}px` });
      parent.append(bubble);
      const remove = () => {
        bubble.remove();
        undos.delete(remove);
      };
      undos.add(remove);
      life.after(ms, remove);
    },

    stop() {
      for (const undo of [...undos].reverse()) undo();
      undos.clear();
    },
  };

  for (const type of ["pointermove", "pointerdown"]) {
    life.on<PointerEvent>(
      window,
      type,
      (event) => {
        Object.assign(life.pointer, {
          x: event.clientX,
          y: event.clientY,
          movedAt: performance.now(),
          isMouse: event.pointerType === "mouse",
        });
      },
      { passive: true, capture: true },
    );
  }
  life.on<CustomEvent<boolean>>(window, LAPTOP_ENTRY, ({ detail }) => {
    isEntering = detail;
    stage.toggleAttribute("data-entering", detail);
  });
  // The stage starts at the top of the page, behind the menu.
  life.onLayout(() => {
    stage.style.top = `${-hero.offsetTop}px`;
    stage.dataset.ready = "";
  });
  return life;
}
