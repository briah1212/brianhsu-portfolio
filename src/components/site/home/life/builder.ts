import { eyesOf, jointsOf, place } from "./drawing";
import { find, type Life } from "./life";
import { blend, clamp, ease, smooth } from "./motion";

/** One blow, in seconds. It ends where it starts, so it loops with no seam. */
const BLOW = 0.92;
/** The part of a blow where the hammer hangs at the top. */
const HANGS_AT = 0.56;
const FALLS_AT = 0.7;
/** His shoulder and wrist, with the hammer raised and on the nail. */
const RAISED = { arm: 15, hand: 9 };
const DOWN = { arm: -10.5, hand: -63.5 };
const SHOULDER = { x: 89, y: 126 };
/** After this many blows he looks up for a bit. */
const BLOWS = 5;
const LOOKS_UP_FOR = 1.7;
const HURRIES_FOR = 2.6;

/** 0 with the hammer raised, 1 on the nail. */
export function swingAt(part: number) {
  if (part < 0.05) return 1;
  if (part < HANGS_AT) return 1 - smooth((part - 0.05) / (HANGS_AT - 0.05));
  if (part < FALLS_AT) {
    const back = (part - HANGS_AT) / (FALLS_AT - HANGS_AT);
    return -0.09 * Math.sin((back * Math.PI) / 2);
  }
  return -0.09 + 1.09 * ((part - FALLS_AT) / (1 - FALLS_AT)) ** 2.3;
}

/** The little guy hammering beside "Projects". */
export function startBuilder(life: Life) {
  const element = find("builder");
  const joints = jointsOf(element, [
    "body",
    "head",
    "board",
    "nail",
    "spark",
    "arm",
    "hand",
  ]);
  const shoulder = joints.arm.parentElement!;
  const eyes = eyesOf(element);

  let part = 0.3;
  let blows = 0;
  let rest = 0;
  let hurry = 0;
  let pace = 1;
  /** How far the board is pushed down, and how fast. */
  let dip = 0;
  let dipSpeed = 0;
  /** 0 is eyes on the nail, 1 on whoever is looking. */
  let looksUp = 0;
  let [eyeX, eyeY] = [0, 0];

  const swing = (k: number) => {
    place(joints.arm, 0, 0, blend(RAISED.arm, DOWN.arm, k));
    place(joints.hand, 0, 0, blend(RAISED.hand, DOWN.hand, k));
  };
  place(joints.nail, 0, 3);
  swing(0.1);
  if (life.isCalm) return;

  life.on(element, "click", () => {
    [hurry, rest] = [HURRIES_FOR, 0];
    const { parentElement: row, offsetLeft, offsetWidth } = element;
    if (row) {
      life.say(row, "Always building.", offsetLeft + offsetWidth / 2, -8, 1500);
    }
  });

  life.loop(element, (seconds, now) => {
    hurry = Math.max(0, hurry - seconds);
    pace = blend(pace, hurry ? 2 : 1, ease(5, seconds));
    const isResting = rest > 0 && part >= HANGS_AT;
    if (isResting) {
      rest -= seconds;
      part = HANGS_AT;
    } else {
      part += (seconds * pace) / BLOW;
    }
    looksUp = blend(
      looksUp,
      isResting && rest > 0.35 ? 1 : 0,
      ease(isResting ? 7 : 9, seconds),
    );
    if (part >= 1) {
      part -= 1;
      dipSpeed += 26;
      blows++;
      if (blows % BLOWS === 0 && !hurry) rest = LOOKS_UP_FOR;
      joints.spark.animate(
        [
          { opacity: 1, transform: "scale(0.7)" },
          { opacity: 1, transform: "scale(1.1)", offset: 0.4 },
          { opacity: 0, transform: "scale(1.3)" },
        ],
        { duration: 230, easing: "ease-out" },
      );
    }

    // The board gives a little and springs back, nail and all.
    dipSpeed += (-520 * dip - 26 * dipSpeed) * seconds;
    dip += dipSpeed * seconds;
    const k = swingAt(part);
    swing(k + Math.sin(now / 520) * 0.02 * looksUp);
    place(joints.board, 0, dip * 1.6);
    place(shoulder, SHOULDER.x, SHOULDER.y + dip * 0.9);
    place(joints.body, 0, k * 0.7);
    const nod = blend(-1.5 - k * 2.6, 3 + Math.sin(now / 600), looksUp);
    place(joints.head, 0, dip * 0.8 + k * 0.7, nod);

    const box = element.getBoundingClientRect();
    const nail = joints.nail.getBoundingClientRect();
    const from = {
      x: box.left + box.width * 0.55,
      y: box.top + box.height * 0.36,
    };
    const toward = ({ x, y }: { x: number; y: number }) => {
      const far = Math.hypot(x - from.x, y - from.y) || 1;
      return [((x - from.x) / far) * 5, ((y - from.y) / far) * 4.5];
    };
    const atNail = toward({ x: nail.left, y: nail.top });
    const atYou = toward(life.pointer);
    const quick = ease(14, seconds);
    eyeX = blend(eyeX, blend(atNail[0], atYou[0], looksUp), quick);
    eyeY = blend(eyeY, blend(atNail[1], atYou[1], looksUp), quick);
    eyes.shift(clamp(eyeX, -5, 5), clamp(eyeY, -5, 5));
    eyes.blink(seconds);
  });
}
