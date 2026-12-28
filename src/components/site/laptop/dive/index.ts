import { areLightsOff } from "@/components/site/home/lights";
import type { MacLayout, MacTheme } from "@/lib/macArrival";
import { clamp, LANDS_AT, ramp, roomColorAt, veilAt, cameraAt } from "./camera";
import type { Rect } from "./camera";
import { loadMascot, paintLockScreen, viewSize } from "./lockScreen";
import { loadBitmap, paintDesktop, paintMat, toDataUrl } from "./pictures";
import { whenIdle } from "./idle";
import { createStage, openStage } from "./stage";
import type { ScreenState, Stage } from "./stage";

/** What the laptop shows on Home: locked at first, later its desktop. */
export type LaptopScreen =
  | { kind: "locked"; theme: MacTheme }
  | { kind: "desktop"; theme: MacTheme; layout: MacLayout };

const LAPTOP_PICTURES = {
  locked: "/site/laptop-locked.webp",
  dark: "/site/laptop.webp",
  light: "/site/laptop-light.webp",
} as const;

const pictureOf = (screen: LaptopScreen) =>
  LAPTOP_PICTURES[screen.kind === "locked" ? "locked" : screen.theme];

/** The clock the ribbons are at in the picture on Home. */
const RIBBONS_AT = 3;
/** The lock screen slides off by itself on the way in. */
const UNLOCKS = [1.3, 1.9] as const;
/** The ring starts just before the screen fills the window. */
const RING_FROM = LANDS_AT - 0.25;
const RING_FOR = 0.8;
/** Off to the Mac: the locked one still has to wake up, so it can go early. */
const LEAVES_AT = { locked: LANDS_AT + 0.2, desktop: LANDS_AT + 0.55 };
const ENDS_AT = LANDS_AT + 0.9;

const SLOW_FRAME_MS = 21;
/** After a hitch it goes on from close to where it was. */
const LONGEST_STEP_MS = 120;
const LEAST_DETAIL = 0.55;

/** As sharp as the screen, but never more pixels than are worth the wait. */
const MOST_PIXELS = 6_000_000;
const faceScale = () =>
  Math.min(
    2,
    Math.max(1.5, devicePixelRatio || 1),
    Math.sqrt(MOST_PIXELS / (innerWidth * innerHeight)),
  );

/** Large enough to hand over, small enough to get ready in time. */
const HANDOVER_SCALE = 1.5;

/** The laptop on a hidden canvas, ready to go. */
export interface Ready {
  screen: LaptopScreen;
  canvas: HTMLCanvasElement;
  stage: Stage;
  /** The desktop to hand to the Mac. */
  desktop: Promise<string | null>;
}

const STILL: ScreenState = {
  clock: RIBBONS_AT,
  calm: 0,
  day: 0,
  ring: null,
  isNight: false,
  faceLift: 0,
  faceFade: 1,
};

async function openCanvas() {
  await whenIdle();
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;z-index:50;width:100%;height:100%;visibility:hidden";
  document.body.append(canvas);
  const empty = await openStage(canvas);
  if (empty) return { canvas, empty };
  canvas.remove();
  return null;
}

let spare: ReturnType<typeof openCanvas> | undefined;

/** Does the slow part ahead of time. It needs no pictures. */
export function warmUp(): void {
  spare ??= openCanvas();
}

function takeSpare(): ReturnType<typeof openCanvas> {
  const taken = spare ?? openCanvas();
  spare = undefined;
  return taken;
}

async function setUp(screen: LaptopScreen): Promise<Ready | null> {
  const scale = faceScale();
  const paintFace = async () => {
    if (screen.kind === "locked") {
      const face = document.createElement("canvas");
      paintLockScreen(face, viewSize(), scale, await loadMascot());
      return { face, desktop: Promise.resolve(null) };
    }
    const { theme, layout } = screen;
    const sheet = await loadBitmap(`/site/desktop-parts-${theme}.webp`);
    await whenIdle();
    const face = paintDesktop(layout, viewSize(), scale, theme, sheet);
    sheet.close();
    const share = Math.min(1, HANDOVER_SCALE / scale);
    return {
      face,
      desktop: whenIdle()
        .then(() => toDataUrl(face, share))
        .catch(() => null),
    };
  };
  const [laptop, { face, desktop }] = await Promise.all([
    loadBitmap(pictureOf(screen)),
    paintFace(),
  ]);

  const opened = await takeSpare();
  if (!opened) return null;
  const { canvas, empty } = opened;
  await whenIdle();
  const mat = paintMat();
  const stage = await createStage(empty, {
    laptop,
    mat,
    face,
    faceScale: scale,
  });
  laptop.close();
  await stage.tune({ x: 0, y: 0, width: 640, height: 514 }, STILL);
  canvas.dataset.ready = "";
  return { screen, canvas, stage, desktop };
}

function takeDown({ canvas, stage }: Ready) {
  canvas.remove();
  stage.dispose();
}

let prepared: { key: string; ready: Promise<Ready | null> } | undefined;

/**
 * Gets everything ready, so that the click can start at once. Null where the
 * browser can't draw it.
 */
export function prepareDive(screen: LaptopScreen): Promise<Ready | null> {
  const minute = Math.floor(Date.now() / 60_000);
  const key = JSON.stringify([screen, viewSize(), minute]);
  if (prepared?.key !== key) {
    forgetDive();
    const ready = setUp(screen);
    prepared = { key, ready };
    ready.catch(() => {
      if (prepared?.key === key) prepared = undefined;
    });
  }
  return prepared!.ready;
}

function forgetDive() {
  const old = prepared;
  prepared = undefined;
  old?.ready.then((ready) => ready && takeDown(ready)).catch(() => {});
}

/** Slides the page past, as if it were in the room with the laptop. */
function takePage(isNight: boolean) {
  const pieces = [...document.body.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      !["SCRIPT", "STYLE", "TEMPLATE", "CANVAS"].includes(child.tagName),
  );
  const { body, documentElement: page } = document;
  const before = [page, body, ...pieces].map(
    (element) => [element, element.getAttribute("style")] as const,
  );
  page.style.overflow = "hidden";
  // What is below the window only makes it heavier to move.
  const unseen = [...document.querySelectorAll<HTMLElement>("main > *, footer")]
    .filter((part) => part.getBoundingClientRect().top > innerHeight)
    .map((part) => [part, part.style.visibility] as const);
  for (const [part] of unseen) part.style.visibility = "hidden";
  let around: readonly [number, number] = [0, 0];

  return {
    /** The point of the page that everything moves around. */
    pin(point: readonly [number, number]) {
      around = point;
      const places = pieces.map((piece) => piece.getBoundingClientRect());
      pieces.forEach(({ style }, index) => {
        const { x, y } = places[index];
        style.transformOrigin = `${point[0] - x}px ${point[1] - y}px`;
        style.willChange = "transform";
      });
    },
    move(aim: readonly [number, number], scale: number, seconds: number) {
      const color = roomColorAt(seconds, isNight).map(Math.round);
      body.style.backgroundColor = `rgb(${color})`;
      const isCovered = veilAt(seconds) === 1;
      const transform = `translate(${aim[0] - around[0]}px, ${aim[1] - around[1]}px) scale(${scale})`;
      for (const { style } of pieces) {
        style.transform = transform;
        if (isCovered) style.visibility = "hidden";
      }
    },
    putBack() {
      for (const [part, visibility] of unseen) {
        part.style.visibility = visibility;
      }
      for (const [element, style] of before) {
        if (style === null) element.removeAttribute("style");
        else element.setAttribute("style", style);
      }
    },
  };
}

export interface Dive {
  /** Back to the page as it was. */
  cancel: () => void;
}

/**
 * Leans in to the laptop until its screen fills the window. `onLeave` gets the
 * picture to hand to the Mac, when it is time to go there.
 */
export function startDive(
  ready: Ready,
  picture: HTMLElement,
  onLeave: (desktop: string | null) => void,
): Dive {
  const { screen, canvas, stage } = ready;
  const isNight = areLightsOff();
  const page = takePage(isNight);
  const { x, y, width, height } = picture.getBoundingClientRect();
  const rect: Rect = { x, y, width, height };
  page.pin(cameraAt(0, rect, viewSize()).aim);
  // With its mat, which is drawn too.
  const onPage = picture.parentElement ?? picture;
  onPage.style.visibility = "hidden";

  const isLocked = screen.kind === "locked";
  const isLight = screen.theme === "light";
  let seconds = 0;
  let last: number | null = null;
  let detail = 1;
  let slowFrames = 0;
  let hasLeft = false;
  let desktop: string | null | undefined;
  void ready.desktop.then((made) => (desktop = made));
  let frame = 0;

  function show() {
    const unlocked = ramp(...UNLOCKS, seconds);
    const ring = (seconds - RING_FROM) / RING_FOR;
    const camera = stage.draw(
      seconds,
      rect,
      {
        clock: RIBBONS_AT + seconds * 1.4,
        calm: isLocked
          ? ramp(LANDS_AT - 0.1, LEAVES_AT.locked + 0.1, seconds)
          : 1,
        // The light theme's lock screen starts dark, like Home's picture.
        day: !isLight ? 0 : isLocked ? ramp(0.3, 1.5, seconds) : 1,
        ring: ring > 0 && ring < 1 ? ring : null,
        isNight,
        faceLift: isLocked ? unlocked * 0.55 : 0,
        faceFade: isLocked
          ? 1 - ramp(0.35, 1, unlocked)
          : ramp(0, 0.3, seconds),
      },
      detail,
    );
    page.move(camera.aim, 1 / camera.shrink, seconds);
  }

  function tick(now: number) {
    const elapsed = last === null ? 0 : now - last;
    last = now;
    // A slow computer gets fewer pixels rather than fewer pictures.
    slowFrames =
      elapsed > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 0.34);
    if (slowFrames >= 2 && detail > LEAST_DETAIL) {
      detail = Math.max(LEAST_DETAIL, detail - 0.15);
      slowFrames = 0;
    }
    seconds = clamp(
      seconds + Math.min(LONGEST_STEP_MS, elapsed) / 1000,
      0,
      ENDS_AT,
    );
    show();
    if (!hasLeft && seconds >= LEAVES_AT[screen.kind]) {
      // It is nearly always ready by now. If not, the Mac wakes up without it.
      if (desktop !== undefined || seconds >= ENDS_AT) {
        hasLeft = true;
        onLeave(desktop ?? null);
      }
    }
    if (seconds < ENDS_AT) frame = requestAnimationFrame(tick);
  }
  // Nothing behind it may scroll away.
  const stay = (event: Event) => event.preventDefault();
  canvas.addEventListener("wheel", stay, { passive: false });
  canvas.addEventListener("touchmove", stay, { passive: false });
  show();
  canvas.dataset.testid = "laptop-dive";
  canvas.style.visibility = "visible";
  frame = requestAnimationFrame(tick);

  return {
    cancel() {
      cancelAnimationFrame(frame);
      page.putBack();
      onPage.style.visibility = "";
      forgetDive();
    },
  };
}
