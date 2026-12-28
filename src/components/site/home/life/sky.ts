import { MAT_SIZE } from "@/components/site/laptop/mat";
import { find, type Life } from "./life";
import { areLightsOff, LIGHTS } from "../lights";
import { buildCity, drawCity, type RoomAt } from "./skyline";

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: ((i * 137.5) % 997) / 997,
  y: (((i * 71.3) % 613) / 613) * 0.62,
  radius: 0.6 + (i % 4) * 0.35,
  twinkle: i,
}));
/** The lower edge of the laptop's mat, corner by corner, in its own size. */
const MAT_EDGE = [
  [120, 890],
  [504, 1267],
  [682, 1276],
  [1540, 930],
] as const;
/** Between a roof and whatever is above it. */
const GAP = 12;
const LEAST_ROOM = 34;
/** No building reaches higher than this from the top of the page. */
const HIGHEST = 150;

/** Where something is on the page, whatever it is doing as it pops in. */
function pageBox(element: HTMLElement) {
  let [x, y] = [0, 0];
  let at: Element | null = element;
  while (at instanceof HTMLElement) {
    x += at.offsetLeft;
    y += at.offsetTop;
    at = at.offsetParent;
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight };
}

function measureRoom(height: number): RoomAt {
  const things = [...find("words").children, find("step")]
    // The buttons are in a row of their own.
    .flatMap((element) =>
      element.querySelector("a") ? [...element.children] : [element],
    )
    .filter((element) => element instanceof HTMLElement)
    .map(pageBox)
    .map((box) => ({
      left: box.x - GAP,
      right: box.x + box.width + GAP,
      bottom: box.y + box.height + 5,
    }));
  const mat = pageBox(find("laptop"));
  const edge = MAT_EDGE.map(([x, y]) => ({
    x: mat.x + (x / MAT_SIZE.width) * mat.width,
    y: mat.y + (y / MAT_SIZE.height) * mat.height,
  }));

  return (x) => {
    let lowest = HIGHEST;
    for (const { left, right, bottom } of things) {
      if (x > left && x < right) lowest = Math.max(lowest, bottom);
    }
    edge.slice(1).forEach((to, i) => {
      const from = edge[i];
      if (x < from.x || x > to.x) return;
      const part = (x - from.x) / (to.x - from.x);
      lowest = Math.max(lowest, from.y + (to.y - from.y) * part);
    });
    return Math.max(LEAST_ROOM, height - lowest - GAP);
  };
}

/** The skyline, and the stars over it at night. */
export function startSky(life: Life) {
  const sky = find("sky");
  const canvas = find<HTMLCanvasElement>("stars");
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let shown = 0;

  function drawStars(now: number) {
    if (!context) return;
    const isNight = areLightsOff();
    if (!isNight && !shown) return;
    shown += (Number(isNight) - shown) * (life.isCalm ? 1 : 0.12);
    if (!isNight && shown < 0.02) shown = 0;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#fff";
    for (const { x, y, radius, twinkle } of STARS) {
      context.globalAlpha =
        shown * (0.45 + 0.4 * Math.sin(now / 900 + twinkle));
      context.beginPath();
      context.arc(x * width, y * height, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  life.onLayout(() => {
    width = life.stage.clientWidth;
    height = life.stage.clientHeight;
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context?.scale(ratio, ratio);
    sky.innerHTML = drawCity(width, buildCity(width, measureRoom(height)));
    sky.dataset.ready = "";
    drawStars(0);
  });

  if (life.isCalm) life.on(window, LIGHTS, () => drawStars(0));
  else life.loop(life.hero, (_, now) => drawStars(now));
}
