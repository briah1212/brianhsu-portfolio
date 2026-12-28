import { eyesOf, jointsOf } from "./drawing";
import { edgeAt, isOnLid, type Side } from "./lid";
import { find, type Life } from "./life";
import { LIGHTS } from "../lights";
import { between, blend, clamp, ease, RADIANS } from "./motion";

/** How far down he is behind the edge, in percent of his drawing. */
const HIDDEN = 102;
const EYES_OUT = 45;
const OUT = 30;
/** The lid takes this long to open. */
const LID_OPENS_IN = 1.8;
const SOFT = "cubic-bezier(0.4, 0, 0.3, 1)";
const QUICK = "cubic-bezier(0.5, 0, 0.9, 0.6)";

/** Where he comes up, and how many degrees he leans to one side. */
interface Spot {
  side: Side;
  along: number;
  lean: number;
}

const leanFrom = (side: Side) =>
  side === "right"
    ? between(-19, 13)
    : between(5, 17) * (Math.random() < 0.5 ? -1 : 1);

function chooseSpot(): Spot {
  const side = Math.random() < 0.62 ? "top" : "right";
  const along = side === "top" ? between(0.17, 0.41) : between(0.12, 0.26);
  return { side, along, lean: leanFrom(side) };
}

/** What a scene is cut short with when he hides. */
const HID = Symbol("hid");

/**
 * The little guy behind the laptop. Mostly he peeks. Now and then he covers his
 * face, or is shy. He hides when the pointer comes near, and comes up again
 * somewhere else.
 */
export function startPeeker(life: Life) {
  const element = find("peeker");
  const hands = find("peeker-hands");
  const picture = find("picture");
  const body = element.firstElementChild as HTMLElement;
  const { head, ...mittens } = jointsOf(element, ["head", "coverL", "coverR"]);
  const eyes = eyesOf(element);

  let spot: Spot = { side: "top", along: 0.27, lean: 0 };
  let isUp = false;
  let isFound = false;
  let wait = 0.7;
  let opening = 0;
  let clock = 0;
  /** Each time he comes up or hides, so that an old scene knows it is over. */
  let turn = 0;
  let lastScene = "";
  let holds: { until: number; go: () => void; quit: (why: symbol) => void }[] =
    [];
  let isLookingAtCord = false;
  let alarm = 0;
  let tilt = 0;
  let lastPointer = { x: 0, y: 0 };

  /** His width, also while he is hidden. The same share is in home.css. */
  const width = () => picture.offsetWidth * 0.2;
  const angleOf = ({ side, along, lean }: Spot) =>
    edgeAt(side, along).angle + lean * RADIANS;

  /** Where his face is once he is up. */
  function faceAt(where: Spot) {
    const box = picture.getBoundingClientRect();
    const point = edgeAt(where.side, where.along);
    const angle = angleOf(where);
    const out = width() * 0.39;
    return {
      x: box.left + point.x * box.width + Math.sin(angle) * out,
      y: box.top + point.y * box.height - Math.cos(angle) * out,
    };
  }

  function isPointerNear(where: Spot, more = 0) {
    const face = faceAt(where);
    const { x, y } = life.pointer;
    // A quick move scares him from further away.
    const reach = width() / 2 + 46 + alarm * 70 + more;
    return Math.hypot(x - face.x, y - face.y) < reach;
  }

  /** He never covers the menu or the words. */
  function isClear(where: Spot) {
    const face = faceAt(where);
    const radius = width() * 0.42;
    const others = document.querySelectorAll(
      "header nav, [data-home='words'] :is(p, a)",
    );
    return (
      face.x + radius < innerWidth - 6 &&
      [...others].every((other) => {
        const box = other.getBoundingClientRect();
        return (
          face.x + radius < box.left ||
          face.x - radius > box.right ||
          face.y + radius < box.top ||
          face.y - radius > box.bottom
        );
      })
    );
  }

  function moveTo(next: Spot) {
    spot = next;
    const { x, y, angle } = edgeAt(next.side, next.along);
    for (const { style } of [element, hands]) {
      style.left = `${x * 100}%`;
      style.top = `${y * 100}%`;
      style.transform = `translate(-50%, -100%) rotate(${angle}rad)`;
    }
  }

  function rise(down: number, ms: number, easing = SOFT) {
    body.style.transition = `transform ${life.isCalm ? 0 : ms}ms ${easing}`;
    body.style.transform = `rotate(${spot.lean.toFixed(1)}deg) translateY(${down.toFixed(1)}%)`;
  }
  const lean = (degrees: number) => {
    const next = { ...spot, lean: degrees };
    if (isClear(next)) spot = next;
  };
  const grip = (isHolding: boolean) =>
    hands.toggleAttribute("data-holding", isHolding);
  const coverFace = (isCovered: boolean) => {
    for (const mitten of Object.values(mittens)) {
      mitten.style.display = isCovered ? "" : "none";
    }
  };
  const hold = (seconds: number) =>
    new Promise<void>((go, quit) => {
      holds.push({ until: clock + seconds, go, quit });
    });

  const scenes = {
    /** Hands, then eyes over the edge, then the rest, looking around. */
    async peek() {
      grip(true);
      await hold(between(0.25, 0.45));
      rise(EYES_OUT + between(-3, 3), 340);
      await hold(between(0.9, 1.6));
      lean(spot.lean * between(0.5, 1.15));
      rise(OUT + between(-3, 5), 460);
      await hold(between(1.7, 2.6));
      lean(spot.lean + between(3, 7) * (Math.random() < 0.5 ? -1 : 1));
      rise(OUT + between(-2, 5), 620);
      await hold(between(1.8, 2.8));
    },
    /** Up with his face covered, still for a bit, and down again. */
    async peekaboo() {
      coverFace(true);
      rise(OUT + 9, 620);
      await hold(between(1.8, 2.5));
      lean(spot.lean + between(3, 6) * (spot.lean > 0 ? -1 : 1));
      rise(OUT + 10, 480);
      await hold(between(1.4, 2));
      rise(HIDDEN, 520);
      await hold(0.5);
    },
    /** A second of eyes, twice, each from another angle. Then a bit braver. */
    async shy() {
      const hideAndTurn = async (seconds: number) => {
        rise(HIDDEN, 420);
        await hold(seconds);
        lean(
          spot.side === "top"
            ? -Math.sign(spot.lean) * between(5, 17)
            : leanFrom(spot.side),
        );
        rise(HIDDEN, 0);
        await hold(0.05);
      };
      grip(true);
      await hold(0.4);
      rise(EYES_OUT, 520);
      await hold(between(1.2, 1.6));
      await hideAndTurn(between(1, 1.6));
      rise(EYES_OUT - 3, 560);
      await hold(between(1.2, 1.6));
      await hideAndTurn(between(1.3, 2));
      rise(EYES_OUT - 2, 700);
      await hold(1);
      rise(OUT + 5, 680);
      await hold(1.8);
      rise(HIDDEN, 460);
      await hold(0.5);
    },
  };

  /** Mostly the plain peek, and never one of the others twice running. */
  function chooseScene(): keyof typeof scenes {
    if (lastScene !== "peek" || Math.random() < 0.58) return "peek";
    return Math.random() < 0.5 ? "peekaboo" : "shy";
  }

  function endScene() {
    const quitting = holds;
    holds = [];
    for (const { quit } of quitting) quit(HID);
    return ++turn;
  }

  function hide(seconds: number) {
    const mine = endScene();
    [isUp, isFound, wait] = [false, false, seconds];
    grip(false);
    rise(HIDDEN, 150, QUICK);
    life.after(160, () => {
      if (mine !== turn) return;
      coverFace(false);
      element.hidden = true;
    });
  }

  function comeUp() {
    const free = Array.from({ length: 14 }, chooseSpot).filter(
      (where) => isClear(where) && !isPointerNear(where, 90),
    );
    const elsewhere = free.filter(
      ({ side, along }) =>
        side !== spot.side || Math.abs(along - spot.along) > 0.06,
    );
    const choices = elsewhere.length ? elsewhere : free;
    if (!choices.length) {
      wait = 0.3;
      return;
    }
    const scene = chooseScene();
    lastScene = scene;
    const isCovered = scene === "peekaboo";
    const onTop = choices.find(({ side }) => side === "top");
    moveTo((isCovered && onTop) || choices[0]);
    element.hidden = false;
    element.dataset.scene = scene;
    coverFace(false);
    rise(HIDDEN, 0);
    // So that he starts from there.
    void element.offsetWidth;
    isUp = true;
    const mine = endScene();
    scenes[scene]().then(
      () => {
        if (mine === turn) hide(between(1, 2.6));
      },
      (why) => {
        if (why !== HID) throw why;
      },
    );
  }

  function beFound() {
    const mine = endScene();
    isFound = true;
    coverFace(false);
    grip(true);
    rise(OUT - 4, 260);
    const face = faceAt(spot);
    const stage = life.stage.getBoundingClientRect();
    life.say(
      life.stage,
      "You found me!",
      clamp(face.x - stage.left, 80, stage.width - 80),
      Math.max(60, face.y - stage.top - width() * 0.42),
      1500,
    );
    life.after(1600, () => {
      if (life.isCalm) isFound = false;
      else if (mine === turn) hide(1.3);
    });
  }

  // He is inside the laptop's link, and sticks out of it. A click on him is not
  // for the laptop.
  life.on<MouseEvent>(
    life.hero,
    "click",
    (event) => {
      const isOnButton = (event.target as Element).closest(
        "button, [data-home='step'], [data-home='words'] a",
      );
      if (!event.detail || !isUp || isOnButton) return;
      const face = faceAt(spot);
      const box = picture.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      const isOnHim =
        Math.hypot(x - face.x, y - face.y) < width() * 0.46 &&
        !isOnLid((x - box.left) / box.width, (y - box.top) / box.height);
      if (!isOnHim) return;
      event.preventDefault();
      event.stopPropagation();
      if (!isFound) beFound();
    },
    { capture: true },
  );
  if (life.isCalm) {
    moveTo(spot);
    coverFace(false);
    element.hidden = false;
    grip(true);
    rise(OUT, 0);
    isUp = true;
    return;
  }

  life.on(window, LIGHTS, () => {
    isLookingAtCord = true;
    life.after(1300, () => {
      isLookingAtCord = false;
    });
  });
  life.onStop(endScene);

  life.loop(picture, (seconds, now) => {
    if (picture.dataset.lid === "opening") opening += seconds;
    const isLidOpen = picture.dataset.lid === "open" || opening > LID_OPENS_IN;
    if (!isLidOpen) return;

    clock += seconds;
    const { pointer } = life;
    const moved = Math.hypot(
      pointer.x - lastPointer.x,
      pointer.y - lastPointer.y,
    );
    lastPointer = { x: pointer.x, y: pointer.y };
    alarm = blend(alarm, moved / seconds > 900 ? 1 : 0, ease(6, seconds));

    if (!isUp) {
      wait -= seconds;
      if (wait < 0 && !life.isRunnerOut) comeUp();
      return;
    }
    if (life.isRunnerOut) return hide(0.6);
    if (!isFound && pointer.isMouse && isPointerNear(spot)) {
      return hide(between(0.55, 1.05));
    }

    const due = holds.filter(({ until }) => until <= clock);
    holds = holds.filter(({ until }) => until > clock);
    for (const { go } of due) go();

    const knob = isLookingAtCord && find("knob").getBoundingClientRect();
    const target = knob ? { x: knob.left, y: knob.top } : pointer;
    eyes.lookAt(target.x, target.y, 5.6, angleOf(spot));
    eyes.blink(seconds);
    const toPointer = clamp((pointer.x - faceAt(spot).x) / 140, -3.5, 3.5);
    tilt = blend(tilt, toPointer + Math.sin(now / 900) * 0.8, ease(6, seconds));
    head.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
  });
}
