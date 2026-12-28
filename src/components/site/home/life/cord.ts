import { find, type Life } from "./life";
import { areLightsOff, resetLights, switchLights } from "../lights";
import { between, clamp, ease } from "./motion";

const LINKS = 9;
/** On a phone it ends above the menu, which is on a line of its own there. */
const LENGTH = { page: 132, phone: 24 };
/** Pulled this much longer, it clicks. */
const CLICKS_AT = 24;
const MOST_STRETCH = 52;
const GRAVITY = 1900;
/** A tap tugs it down and lets go, in this many seconds. */
const TUG_FOR = 0.34;
/** This close to the knob, nothing pushes the cord. */
const REACH = 40;
/** Moved less than this, a press is a tap. */
const TAP = 6;
const STEPS = 2;
const ROUNDS = 14;

/** A quiet tick, like a switch. */
function createTick() {
  let audio: AudioContext | null = null;
  return {
    /** Browsers only allow sound that starts with a press. */
    wake() {
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") audio.resume().catch(() => {});
      } catch {
        // No sound, then.
      }
    },
    play() {
      if (audio?.state !== "running") return;
      const start = audio.currentTime;
      for (const [after, pitch, volume] of [
        [0, 2100, 0.05],
        [0.035, 1300, 0.035],
      ]) {
        const tone = new OscillatorNode(audio, {
          type: "square",
          frequency: pitch,
        });
        const gain = new GainNode(audio);
        gain.gain.setValueAtTime(volume, start + after);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + after + 0.022);
        tone.connect(gain).connect(audio.destination);
        tone.start(start + after);
        tone.stop(start + after + 0.03);
      }
    },
    close: () => void audio?.close(),
  };
}

/**
 * The light cord in the top right corner. It drops in, swings when something
 * brushes past, and one tug turns the lights off or on.
 */
export function startCord(life: Life) {
  const line = find<SVGPathElement>("cord");
  const knob = find<HTMLButtonElement>("knob");
  const tick = createTick();
  const points = Array.from({ length: LINKS + 1 }, (_, i) => ({
    x: 0,
    y: i,
    lastX: 0,
    lastY: i,
  }));
  const end = points[LINKS];

  let anchor = 0;
  let fullLength = LENGTH.page;
  let length = life.isCalm ? fullLength : LINKS;
  let held: { x: number; y: number; dx: number; dy: number } | null = null;
  let start = { x: 0, y: 0 };
  let moved = 0;
  let hasClicked = false;
  let tug = 0;
  /** A tap that has not switched the lights yet. */
  let isDue = false;

  function click() {
    switchLights();
    knob.setAttribute("aria-pressed", String(areLightsOff()));
    tick.play();
  }
  function settleTap() {
    if (!isDue) return;
    isDue = false;
    click();
  }
  function tap() {
    if (life.isCalm) return click();
    settleTap();
    tug = 1;
    isDue = true;
  }

  let painted = "";
  function paint() {
    // Most of the time it hangs still.
    const now = `${end.x.toFixed(1)} ${end.y.toFixed(1)} ${points[4].x.toFixed(1)}`;
    if (now === painted) return;
    painted = now;
    const middle = points.slice(1, -1).map((point, i) => {
      const next = points[i + 2];
      return `Q${point.x.toFixed(1)} ${point.y.toFixed(1)} ${((point.x + next.x) / 2).toFixed(1)} ${((point.y + next.y) / 2).toFixed(1)}`;
    });
    line.setAttribute(
      "d",
      `M${points[0].x.toFixed(1)} -4${middle.join("")}L${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
    );
    const before = points[LINKS - 2];
    const angle = -Math.atan2(end.x - before.x, end.y - before.y);
    knob.style.transform = `translate(${end.x.toFixed(1)}px, ${end.y.toFixed(1)}px) translate(-50%, -8%) rotate(${angle.toFixed(3)}rad)`;
  }

  life.onLayout(() => {
    const menu = document.querySelector("header nav")?.getBoundingClientRect();
    const width = life.stage.clientWidth;
    const room = width - (menu?.right ?? 0);
    const isStacked = (menu?.left ?? 0) < width * 0.3;
    const isRoomy = !isStacked && room > 74;
    const inset = isStacked ? 34 : isRoomy ? Math.min(74, room / 2) : 17;
    const by = width - inset - anchor;
    anchor += by;
    fullLength = isStacked ? LENGTH.phone : LENGTH.page;
    for (const point of points) {
      point.x += by;
      point.lastX += by;
    }
    if (!life.isCalm) return;
    points.forEach((point, i) => (point.y = (fullLength / LINKS) * i));
    paint();
  });

  life.on<PointerEvent>(knob, "pointerdown", (event) => {
    if (event.button) return;
    event.preventDefault();
    // Safari allows sound from the first release on, so its first pull is silent.
    tick.wake();
    settleTap();
    knob.setPointerCapture(event.pointerId);
    const stage = life.stage.getBoundingClientRect();
    held = {
      x: end.x,
      y: end.y,
      dx: end.x + stage.left - event.clientX,
      dy: end.y + stage.top - event.clientY,
    };
    start = { x: event.clientX, y: event.clientY };
    [tug, moved, hasClicked] = [0, 0, false];
  });
  life.on<PointerEvent>(knob, "pointermove", (event) => {
    if (!held) return;
    const stage = life.stage.getBoundingClientRect();
    held.x = event.clientX + held.dx - stage.left;
    held.y = event.clientY + held.dy - stage.top;
    const far = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    moved = Math.max(moved, far);
  });
  const letGo = () => {
    if (!held) return;
    held = null;
    tick.wake();
    if (moved < TAP && !hasClicked) tap();
  };
  life.on(knob, "pointerup", letGo);
  life.on(knob, "pointercancel", letGo);
  // From the keyboard. A pointer's click has been dealt with above.
  life.on<MouseEvent>(knob, "click", (event) => {
    tick.wake();
    if (!event.detail) tap();
  });
  life.onStop(() => {
    tick.close();
    resetLights();
  });

  paint();
  knob.dataset.ready = "";
  if (life.isCalm) return;

  let wait = 0.5;
  let lastScroll = scrollY;
  let lastPointerX = life.pointer.x;
  let untilDraught = 6;

  /** Pushes the cord sideways, its end the most. */
  const push = (by: number) => {
    points.forEach((point, i) => (point.lastX -= by * (i / LINKS)));
  };

  function sway(seconds: number, now: number) {
    const stage = life.stage.getBoundingClientRect();
    const x = life.pointer.x - stage.left;
    const y = life.pointer.y - stage.top;
    const by = clamp(x - lastPointerX, -40, 40);
    const isPast = (lastPointerX - anchor) * (x - anchor) <= 0;
    // Only the line: the knob stays put for whoever reaches for it.
    if (!held && y > 0 && y < length - REACH && isPast && Math.abs(by) > 1) {
      push(by * 0.1);
    }
    lastPointerX = x;

    const scrolled = clamp(scrollY - lastScroll, -30, 30);
    lastScroll = scrollY;
    if (scrolled) push(-scrolled * 0.018 * Math.sin(now / 160));

    untilDraught -= seconds;
    if (untilDraught < 0) {
      untilDraught = between(7, 13);
      push(1.1);
    }
  }

  function hang(seconds: number, pull: number) {
    const drag = Math.pow(0.985, seconds * 60 * STEPS);
    points.forEach((point, i) => {
      if (!i) return;
      const vx = (point.x - point.lastX) * drag;
      const vy = (point.y - point.lastY) * drag;
      // A tug pulls it down harder than its weight does.
      const weight = tug > 0.4 && i > LINKS - 3 ? 9000 : GRAVITY;
      [point.lastX, point.lastY] = [point.x, point.y];
      point.x += vx;
      point.y += vy + weight * seconds * seconds;
    });

    const reach = held ? Math.hypot(held.x - anchor, held.y) : 0;
    const stretch = held ? clamp(reach - length, 0, MOST_STRETCH) : pull;
    const link = (length + stretch) / LINKS;
    for (let round = 0; round < ROUNDS; round++) {
      Object.assign(points[0], { x: anchor, y: 0 });
      if (held && reach) {
        const part = Math.min(reach, length + MOST_STRETCH) / reach;
        end.x = anchor + (held.x - anchor) * part;
        end.y = held.y * part;
      }
      // A cord only pulls, so a link that is too short stays as it is.
      for (let i = 1; i <= LINKS; i++) {
        const [a, b] = [points[i - 1], points[i]];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const far = Math.hypot(dx, dy) || 1;
        const extra = Math.max(0, far - link) / far;
        const share = i === 1 ? 0 : 0.5;
        a.x += dx * extra * share;
        a.y += dy * extra * share;
        b.x -= dx * extra * (1 - share);
        b.y -= dy * extra * (1 - share);
      }
    }
  }

  life.loop(life.hero, (seconds, now) => {
    wait -= seconds;
    if (wait > 0) return;
    // In someone's hand it stays as long as it is, also while it drops in.
    if (!held) length += (fullLength - length) * ease(5.5, seconds);
    sway(seconds, now);
    tug = Math.max(0, tug - seconds / TUG_FOR);
    const pull = Math.sin((1 - tug) * Math.PI) * (tug ? CLICKS_AT + 12 : 0);
    for (let i = 0; i < STEPS; i++) hang(seconds / STEPS, pull);

    const out = Math.hypot(end.x - anchor, end.y) - length;
    if (held && !hasClicked && out > CLICKS_AT) {
      hasClicked = true;
      click();
    }
    if (tug < 0.55) settleTap();
    paint();
  });
}
