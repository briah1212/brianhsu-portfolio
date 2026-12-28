import { find, type Cab, type Life } from "./life";
import { clamp, ease } from "./motion";

/**
 * The top line of the cab's picture from front to back, as a part of its
 * height. Each point is the highest within reach of a foot.
 */
const ROOF = [
  0.51, 0.53, 0.54, 0.56, 0.56, 0.57, 0.58, 0.58, 0.59, 0.59, 0.62, 0.67, 0.7,
  0.75, 0.78, 0.9, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98,
  0.98, 0.97, 0.97, 0.78, 0.76, 0.72, 0.67, 0.61, 0.6, 0.6, 0.6, 0.59, 0.58,
  0.5,
];
/** How much of its picture is below the street's line, and is its outline. */
const SUNK = 8.5;
/** Where it starts, as a part of the street. */
const PARKED_AT = 0.74;
const CRUISES_AT = 95;
const HURRIES_AT = 620;
const HURRIES_FOR = 1.6;

/** Drives left along the street. It stops for the pointer, and honks. */
export function startCab(life: Life) {
  const element = find("cab");
  let height = 0;
  let waited = 0;
  let hurry = 0;
  const cab: Cab = {
    x: life.stage.clientWidth * PARKED_AT,
    width: 0,
    speed: 0,
    bounce: 0,
    roofAt: (along) =>
      ROOF[Math.round(clamp(along, 0, 1) * (ROOF.length - 1))] * height - SUNK,
  };
  life.cab = cab;

  const honk = (text: string) => {
    const { clientWidth, clientHeight } = life.stage;
    const x = clamp(cab.x + cab.width / 2, 60, clientWidth - 60);
    life.say(life.stage, text, x, clientHeight - height - 2, 1100);
  };
  life.on(element, "click", () => {
    honk("Beep beep!");
    hurry = HURRIES_FOR;
  });

  function drive(seconds: number) {
    const stage = life.stage.getBoundingClientRect();
    cab.width = element.offsetWidth;
    height = element.offsetHeight;
    const x = life.pointer.x - stage.left;
    const y = life.pointer.y - stage.top;
    const ahead = cab.x - x;
    const isBlocked =
      !hurry &&
      x > 0 &&
      y > stage.height - 90 &&
      y < stage.height &&
      ahead > -10 &&
      ahead < 150;

    const wanted = hurry ? HURRIES_AT : isBlocked ? 0 : CRUISES_AT;
    cab.speed += (wanted - cab.speed) * ease(isBlocked ? 7 : 2.4, seconds);
    cab.x -= cab.speed * seconds;
    hurry = Math.max(0, hurry - seconds);
    if (cab.x < -cab.width - 60) {
      cab.x = stage.width + 90;
      hurry = 0;
    }

    if (!isBlocked) waited = 0;
    else if (cab.speed < 4) waited += seconds;
    if (waited > 1.1) {
      honk("Beep!");
      waited = -2.4;
    }

    cab.bounce = Math.max(0, cab.bounce - seconds * 3.2);
    const dip = Math.sin(cab.bounce * Math.PI * 3) * cab.bounce * 2.2;
    const tilt = clamp((wanted - cab.speed) * 0.006, -1.6, 1.6);
    element.toggleAttribute("data-still", cab.speed < 6);
    element.style.transform = `translate(${cab.x.toFixed(1)}px, ${dip.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`;
  }

  element.dataset.ready = "";
  if (life.isCalm) {
    life.onLayout(() => {
      cab.x = life.stage.clientWidth * PARKED_AT;
      drive(0);
    });
    return;
  }
  drive(0);
  life.loop(life.hero, drive);
}
