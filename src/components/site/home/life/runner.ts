import { eyesOf, jointsOf, place, turnAround } from "./drawing";
import { find, type Cab, type Life } from "./life";
import { between, blend, clamp, ease, pick, smooth } from "./motion";
import { footBelow, LEG, strideAt } from "./stride";

const GRAVITY = 2100;
/** Out of sight, left of the street. */
const HOME = -80;
/** The slowest he goes, in pixels a second. */
const STROLL = 105;
/** Where on the cab he lands, along its length. */
const SEAT = 0.52;
/** Faster than this, the cab leaves without him. */
const TOO_FAST = 260;
/** Nearer the top of the page than this, he goes home. */
const TOP = 24;
/** The drawing's height, and where it turns as he leans. */
const DRAWING = { height: 262, hipX: 90, hipY: 166 };
/** Where he strolls to when he is left alone, as parts of the street. */
const SPOTS = [0.12, 0.3, 0.45, 0.6, 0.75, 0.88];

/** Every pose is a list of angles. He eases from one to the next. */
type Pose = Record<
  | "body"
  | "head"
  | "thighA"
  | "kneeA"
  | "thighB"
  | "kneeB"
  | "armA"
  | "elbowA"
  | "armB"
  | "elbowB",
  number
>;

const pose = (
  [body, head]: readonly [number, number],
  [thighA, kneeA, thighB, kneeB]: readonly [number, number, number, number],
  [armA, elbowA, armB, elbowB]: readonly [number, number, number, number],
): Pose => ({
  body,
  head,
  thighA,
  kneeA,
  thighB,
  kneeB,
  armA,
  elbowA,
  armB,
  elbowB,
});

const RISING = pose([8, -4], [74, 92, -34, 46], [-150, 24, 128, 24]);
const FALLING = pose([2, 2], [46, 50, 8, 34], [-118, 16, 104, 16]);

function standing(now: number) {
  const breath = Math.sin(now / 420);
  return pose(
    [breath * 1.1, -breath * 1.4],
    [4, 3, -5, 3],
    [-7 + breath * 2, 14, 9 - breath * 2, 14],
  );
}

function panting(now: number) {
  const breath = Math.sin(now / 105);
  return pose(
    [13 + breath * 3, 5 - breath * 4],
    [14, 28, -7, 20],
    [30, 24, 38, 20],
  );
}

/** Arms out, on the cab's roof. */
function balancing(now: number) {
  const sway = Math.sin(now / 230);
  return pose(
    [2 + sway * 4 + Math.sin(now / 610) * 3, -sway * 5],
    [24, 40, -20, 30],
    [-74 + sway * 12, 10, 82 + sway * 12, 10],
  );
}

/** `jog` is 0 for a walk and 1 for a run. */
function running(phase: number, speed: number, jog: number, armsOut: number) {
  const effort = clamp(0.42 + speed / 560, 0.45, 0.95);
  const bend = effort * blend(0.42, 1, jog);
  const swing = Math.cos((phase + 0.02) * Math.PI * 2);
  const elbow = blend(22, 80, jog);
  const [a, b] = [strideAt(phase), strideAt(phase + 0.5)];
  return pose(
    [2 + 9 * jog, -1 - 5 * jog + swing * 1.5],
    [a.thigh * effort, a.knee * bend + 3, b.thigh * effort, b.knee * bend + 3],
    [
      -swing * 56 * effort + 6 - armsOut,
      elbow,
      swing * 56 * effort + 6 + armsOut,
      elbow,
    ],
  );
}

/** The higher of what is under his two feet. */
const roofUnder = (cab: Cab, along: number) =>
  Math.max(...[-0.05, 0, 0.05].map((by) => cab.roofAt(along + by)));

/**
 * The little guy on the street. He runs the way you scroll and slows down when
 * you stop, so he never has to catch up. Left alone, he strolls about. When the
 * cab gets to him he hops on, rides for a while, and walks off the end.
 */
export function startRunner(life: Life) {
  const element = find("runner");
  const body = element.firstElementChild as HTMLElement;
  const joints = jointsOf(element, [
    "body",
    "head",
    "thighA",
    "shinA",
    "footA",
    "thighB",
    "shinB",
    "footB",
    "upA",
    "foreA",
    "upB",
    "foreB",
  ]);
  const eyes = eyesOf(element);

  let [x, y] = [HOME, 0];
  let [vx, vy] = [0, 0];
  let isInAir = false;
  /** Jumped off the cab, so he comes down on the street. */
  let isLeaving = false;
  /** On the cab: how far along it, and what he is doing there. */
  let ride: {
    along: number;
    speed: number;
    seconds: number;
    stays: number;
    isDone: boolean;
  } | null = null;
  let facing = 1;
  let phase = 0;
  let mode: "stand" | "run" | "pant" | "ride" = "stand";
  let inMode = 0;
  let ran = 0;
  let squash = 0;
  let shown = standing(0);

  let lastScroll = scrollY;
  let scrolled = 0;
  let pace = 0;
  let atTop = 0;
  let goal: number | null = null;
  let untilStroll = 0;
  /** The way he was going, for his first stroll after a scroll. */
  let onward = 0;

  const setMode = (next: typeof mode) => {
    if (mode !== next) [mode, inMode] = [next, 0];
  };

  function puff(count: number, way: number) {
    for (let i = 0; i < count; i++) {
      const cloud = document.createElement("i");
      cloud.className = "home-puff";
      Object.assign(cloud.style, {
        left: `${x + between(-9, 9)}px`,
        bottom: `${y + 1}px`,
        width: `${between(5, 13)}px`,
      });
      cloud.style.setProperty("--x", `${way * between(16, 42)}px`);
      cloud.style.setProperty("--y", `${-between(6, 22)}px`);
      cloud.addEventListener("animationend", () => cloud.remove());
      life.stage.append(cloud);
    }
  }

  function draw(rise: number) {
    const unit = element.offsetHeight / DRAWING.height;
    turnAround(joints.body, shown.body, DRAWING.hipX, DRAWING.hipY);
    place(joints.head, 0, 0, shown.head);
    for (const side of ["A", "B"] as const) {
      const [thigh, knee] = [shown[`thigh${side}`], shown[`knee${side}`]];
      place(joints[`thigh${side}`], 0, 0, -thigh - shown.body);
      place(joints[`shin${side}`], 0, 0, knee);
      const flat = clamp(thigh - knee, -50, 40) * 0.8;
      place(joints[`foot${side}`], 0, 0, isInAir ? 14 : flat);
      place(joints[`up${side}`], 0, 0, -shown[`arm${side}`]);
      place(joints[`fore${side}`], 0, 0, -shown[`elbow${side}`]);
    }
    // His lowest foot decides how high his hips are, so it stays on the ground.
    const reach = Math.max(
      footBelow(shown.thighA, shown.kneeA) + 2,
      footBelow(shown.thighB, shown.kneeB),
    );
    const drop = isInAir ? 0 : LEG - reach;
    element.style.transform = `translate(${x.toFixed(1)}px, ${(-y).toFixed(1)}px) translateX(-50%)`;
    body.style.transform = `translateY(${((drop - rise) * unit).toFixed(2)}px) scale(${(facing * (1 + squash * 0.6)).toFixed(3)}, ${(1 - squash).toFixed(3)})`;
  }

  if (life.isCalm) {
    const stand = () => {
      x = scrollY < TOP ? HOME : life.stage.clientWidth * 0.12;
      draw(0);
    };
    life.onLayout(stand);
    life.on(window, "scroll", stand, { passive: true });
    element.dataset.ready = "";
    return;
  }

  life.on(
    window,
    "scroll",
    () => {
      scrolled += scrollY - lastScroll;
      lastScroll = scrollY;
    },
    { passive: true },
  );
  life.on(element, "click", () => {
    if (isInAir) return;
    vy = Math.sqrt(2 * GRAVITY * element.offsetHeight * 0.6);
    isInAir = true;
    squash = -0.1;
  });
  life.onStop(() => {
    life.isRunnerOut = false;
  });

  /** Picks the next place to stroll to. */
  function chooseGoal(width: number) {
    const spots = SPOTS.map((part) => part * width).filter(
      (spot) => Math.abs(spot - x) > width * 0.13,
    );
    const ahead = spots.filter((spot) => (spot - x) * onward > 0);
    onward = 0;
    if (ahead.length) return pick(ahead)!;
    const isLeft = x < width * 0.3;
    return (
      pick(isLeft ? spots.filter((spot) => spot > width / 2) : spots) ??
      width * 0.6
    );
  }

  /** How fast he would like to go, and which way. */
  function chooseSpeed(seconds: number) {
    const width = life.stage.clientWidth;
    const small = width < 760 ? 0.62 : 1;
    const fastest = clamp(width * 0.42, 240, 700);
    const now = clamp(scrolled / seconds, -fastest * 1.3, fastest * 1.3);
    scrolled = 0;
    // Quick to start and slower to stop, for a few more steps when you do.
    const isPushed = Math.abs(now) > Math.abs(pace) || now * pace < 0;
    pace += (now - pace) * ease(isPushed ? 9 : 1.9, seconds);
    atTop = scrollY < TOP ? atTop + seconds : 0;

    const foot = life.stage.getBoundingClientRect().bottom;
    const isSeen = foot - innerHeight < 40 && scrollY >= TOP;
    const isScrolled = isSeen && Math.abs(pace) > 70;
    const isGoingHome = atTop > 0.3;

    if (isGoingHome) {
      const isGone = x <= HOME || x >= width + 78;
      const way = x > width / 2 ? 1 : -1;
      return {
        wanted: isGone ? 0 : way * fastest * 0.75,
        isScrolled,
        isGoingHome,
      };
    }

    let wanted = 0;
    if (isScrolled) {
      wanted = Math.sign(pace) * clamp(Math.abs(pace), STROLL * small, fastest);
      onward = Math.sign(pace);
    }
    if (isScrolled || !isSeen || ride || isInAir || atTop) {
      goal = null;
      untilStroll = 0.7;
    } else if (goal !== null) {
      const left = goal - x;
      if (Math.abs(left) > 8) wanted = Math.sign(left) * STROLL * 1.5 * small;
      else [goal, untilStroll] = [null, between(1.6, 4.2)];
    } else {
      untilStroll -= seconds;
      if (untilStroll < 0) goal = chooseGoal(width);
    }

    // He comes in as soon as the street is there to see.
    if (x < 58 && isSeen) wanted = Math.max(wanted, 210 * small);
    if (x > width * 0.92) wanted = Math.min(wanted, 0);
    if (x >= width + 78) x = HOME;
    return { wanted, isScrolled, isGoingHome };
  }

  /** On the cab: along its roof, and off either end. Gives his speed on it. */
  function rideAlong(
    cab: Cab,
    on: NonNullable<typeof ride>,
    { wanted, isScrolled, isGoingHome }: ReturnType<typeof chooseSpeed>,
    seconds: number,
  ) {
    on.seconds += seconds;
    const isLate = on.seconds > on.stays || x < 105;
    if (isLate && !isScrolled && !isGoingHome) on.isDone = true;
    let walk = 0;
    if (isScrolled) walk = clamp(wanted, -230, 230);
    else if (on.isDone && !isGoingHome) walk = 105;
    on.speed += clamp(walk - on.speed, -900 * seconds, 900 * seconds);
    on.along += (on.speed * seconds) / cab.width;
    x = cab.x + on.along * cab.width;
    if (Math.abs(on.speed) > 20) facing = Math.sign(on.speed);
    else if (on.seconds > 0.2) facing = -1;

    const isOff = on.along < 0.02 || on.along > 0.98;
    if (cab.speed > TOO_FAST && !isInAir) {
      [vx, vy] = [0, 560];
    } else if (isOff) {
      // Off the front, he has to outrun it.
      vx = on.along < 0.5 ? -cab.speed - 150 : Math.max(80, on.speed * 0.8);
      if (!isInAir) vy = 210;
    } else {
      return Math.abs(on.speed);
    }
    [isInAir, isLeaving, ride] = [true, true, null];
    return Math.abs(on.speed);
  }

  /** Hops onto the cab when it is nearly here, or he is nearly at it. */
  function maybeHopOn(cab: Cab) {
    const half = element.offsetHeight * 0.24;
    const isRight = cab.x + cab.width / 2 > x;
    const room = isRight ? cab.x - x - half : x - half - cab.x - cab.width;
    const closing = (vx + cab.speed) * (isRight ? 1 : -1);
    const isNear = room > -cab.width / 2 && room < Math.max(18, closing * 0.09);
    if (closing <= 0 || !isNear || cab.speed > TOO_FAST) return;
    const rise = roofUnder(cab, SEAT) + 24;
    const seconds = Math.sqrt((2 * rise) / GRAVITY) + Math.sqrt(48 / GRAVITY);
    const landsAt = cab.x - cab.speed * seconds + cab.width * SEAT;
    vx = (landsAt - x) / seconds;
    vy = Math.sqrt(2 * GRAVITY * rise);
    [isInAir, isLeaving, squash] = [true, false, -0.12];
    puff(3, -Math.sign(vx));
  }

  function fall(cab: Cab | null, seconds: number) {
    vy -= GRAVITY * seconds;
    y += vy * seconds;
    const along = cab ? (x - cab.x) / cab.width : -1;
    const isOver = cab && !isLeaving && along > 0.05 && along < 0.95;
    const floor = isOver ? roofUnder(cab, along) : 0;
    if (vy >= 0 || y > floor) return;
    squash = Math.min(0.2, -vy / 3600);
    [y, vy, isInAir, isLeaving] = [floor, 0, false, false];
    if (!isOver) return;
    ride ??= {
      along,
      speed: 0,
      seconds: 0,
      stays: between(2.6, 4.2),
      isDone: false,
    };
    cab.bounce = 1;
  }

  life.loop(life.hero, (seconds, now) => {
    const { cab, pointer } = life;
    const choice = chooseSpeed(seconds);
    inMode += seconds;

    let speed: number;
    if (ride && cab) {
      speed = rideAlong(cab, ride, choice, seconds);
    } else {
      // His feet are off the ground in the air, so he can't change speed there.
      const most = 1500 * seconds;
      if (!isInAir) vx += clamp(choice.wanted - vx, -most, most);
      x += vx * seconds;
      speed = Math.abs(vx);
      if (speed > 26) facing = Math.sign(vx);
      if (cab && !isInAir && x > 8) maybeHopOn(cab);
    }
    if (x < HOME) {
      [x, y, vx, vy] = [HOME, 0, 0, 0];
      [ride, isInAir] = [null, false];
    }
    const width = life.stage.clientWidth;
    x = Math.min(x, width + 80);
    life.isRunnerOut = x > -40 && x < width + 40;

    if (isInAir) {
      fall(cab, seconds);
    } else if (ride && cab) {
      const roof = roofUnder(cab, ride.along);
      y = blend(y, roof, ease(roof > y ? 34 : 13, seconds));
    } else {
      y = 0;
    }

    if (speed > 24) {
      setMode("run");
      if (!ride) ran += speed * seconds;
    } else if (ride) {
      setMode("ride");
    } else if (mode === "run") {
      setMode(ran > 620 ? "pant" : "stand");
      ran = 0;
    } else if (mode === "ride" || (mode === "pant" && inMode > 1.8)) {
      setMode("stand");
    }

    // Short quick steps at a stroll, longer ones at a jog.
    const steps = (element.offsetHeight / 96) * (38 + speed * 0.2);
    phase += Math.min(speed / steps, 3.3) * seconds;
    const jog = smooth(clamp((speed - 130) / 150, 0, 1));

    let next: Pose;
    let quickness = 14;
    let rise = 0;
    if (isInAir) {
      next = vy > 0 ? RISING : FALLING;
      quickness = 16;
    } else if (mode === "run") {
      next = running(phase, speed, jog, ride ? 26 : 0);
      quickness = 34;
      const flight = Math.sin((phase * 2 - 0.8) * Math.PI * 2);
      rise = Math.max(0, flight) * 6.5 * jog;
    } else if (mode === "pant") {
      next = panting(now);
    } else {
      next = mode === "ride" ? balancing(now) : standing(now);
    }
    const part = ease(quickness, seconds);
    shown = Object.fromEntries(
      Object.entries(shown).map(([joint, angle]) => [
        joint,
        blend(angle, next[joint as keyof Pose], part),
      ]),
    ) as Pose;
    squash = blend(squash, 0, ease(11, seconds));
    draw(rise);

    // They follow the pointer while he stands, and look ahead while he moves.
    const box = element.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    if (mode === "stand") {
      // The drawing is mirrored when he faces left.
      const seenX = facing > 0 ? pointer.x : 2 * middle - pointer.x;
      eyes.lookAt(seenX, pointer.y, 4.5);
    } else {
      eyes.shift(4.5, 0);
    }
    eyes.blink(seconds);
  });
  element.dataset.ready = "";
}
