import { eyesOf, jointsOf } from "./drawing";
import { find, type Life } from "./life";
import { between, blend, ease, smooth } from "./motion";

const TAP_FOR = 0.17;
/** The big press of the last key, in seconds. */
const PRESS_FOR = 1.05;
/** The part of it when his hand comes down. */
const LANDS_AT = 0.72;
/** He looks at you for this long after you move. */
const NOTICES_FOR = 1800;

/** How high his arm is during the big press: up, a beat in the air, down. */
function liftAt(part: number) {
  if (part < 0.42) return smooth(part / 0.42);
  if (part < 0.58) return 1;
  if (part < LANDS_AT) return 1 - ((part - 0.58) / (LANDS_AT - 0.58)) ** 2;
  return 0;
}

/**
 * The little guy typing beside "About". He types in bursts and reads what is
 * on his screen. Now and then he lifts an arm for a big press of the last key.
 */
export function startTyper(life: Life) {
  const element = find("typer");
  const joints = jointsOf(element, ["head", "armL", "left", "armR", "right"]);
  const eyes = eyesOf(element);
  if (life.isCalm) return;

  life.on(element, "click", () => {
    element.animate(
      [
        { transform: "none" },
        { transform: "translateY(-10%) scale(0.97, 1.04)", offset: 0.35 },
        { transform: "scale(1.04, 0.95)", offset: 0.8 },
        { transform: "none" },
      ],
      { duration: 500, easing: "ease-out" },
    );
    const { parentElement: place, offsetWidth } = element;
    if (place) life.say(place, "Hi!", offsetWidth * 0.56, -6, 1300);
  });

  /** `tap` goes from 0 to 1, `x` is where along the keys the hand is. */
  const leftHand = { tap: 1, x: 0, to: 0 };
  const rightHand = { tap: 1, x: 0, to: 0 };
  let isRight = false;
  let keysLeft = 9;
  let untilKey = 0.4;
  let press: number | null = null;
  let bump = 0;
  let notice = 0;

  function type(seconds: number) {
    bump = blend(bump, 0, ease(14, seconds));
    if (press !== null) {
      const before = press;
      press += seconds / PRESS_FOR;
      if (before < LANDS_AT && press >= LANDS_AT) bump = 1;
      if (press < 1) return;
      press = null;
      untilKey = between(0.7, 1.5);
      keysLeft = Math.round(between(8, 21));
      return;
    }
    untilKey -= seconds;
    if (untilKey > 0) return;
    if (keysLeft > 0) {
      keysLeft--;
      const hand = isRight ? rightHand : leftHand;
      hand.tap = 0;
      hand.to = between(-0.5, 0.5) * (isRight ? 7 : 3);
      if (Math.random() < 0.82) isRight = !isRight;
      untilKey = between(0.105, 0.195);
    } else if (Math.random() < 0.6) {
      press = 0;
      rightHand.to = 0;
    } else {
      keysLeft = Math.round(between(8, 23));
      untilKey = between(0.7, 1.9);
    }
  }

  life.loop(element, (seconds, now) => {
    type(seconds);
    for (const hand of [leftHand, rightHand]) {
      hand.tap = Math.min(1, hand.tap + seconds / TAP_FOR);
      hand.x = blend(hand.x, hand.to, ease(18, seconds));
    }
    const lift = press === null ? 0 : liftAt(press);
    const left = Math.sin(leftHand.tap * Math.PI);
    const right = Math.sin(rightHand.tap * Math.PI);
    const at = (x: number, y: number) =>
      `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
    // A sleeve goes some of the way with its hand, and the hand the rest.
    joints.armL.setAttribute("transform", at(leftHand.x * 0.3, left * -1.6));
    joints.left.setAttribute(
      "transform",
      `${at(leftHand.x * 0.35, left * -1.5)} rotate(${(left * 1.6).toFixed(2)} 84 168)`,
    );
    joints.armR.setAttribute(
      "transform",
      `${at(rightHand.x * 0.6, right * -0.4)} rotate(${(right * 2.6 + lift * 21).toFixed(2)} 160 150)`,
    );
    joints.right.setAttribute(
      "transform",
      `${at(rightHand.x * 0.2, right * -1.5)} rotate(${(right * -2 - lift * 12).toFixed(2)} 122 168)`,
    );

    const { x, y, movedAt } = life.pointer;
    const isNoticing = now - movedAt < NOTICES_FOR && press === null;
    notice = blend(notice, isNoticing ? 1 : 0, ease(6, seconds));
    const box = element.getBoundingClientRect();
    eyes.lookAt(
      blend(box.left + box.width * 0.24, x, notice),
      blend(box.top + box.height * 0.8, y, notice),
      4.3,
    );
    eyes.blink(seconds);
    const nod = (notice - 1) * 2.2 + Math.sin(now / 1300) * 0.8 + lift * 3;
    joints.head.setAttribute(
      "transform",
      `${at(0, bump * 1.6)} rotate(${nod.toFixed(2)} 118 112)`,
    );
  });
}
