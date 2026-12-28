import { between, clamp } from "./motion";

/** The parts of a drawing that move, by their `data-joint` names. */
export function jointsOf<Name extends string>(
  drawing: Element,
  names: readonly Name[],
) {
  return Object.fromEntries(
    names.map((name) => {
      const joint = drawing.querySelector<SVGGElement>(
        `[data-joint="${name}"]`,
      );
      if (!joint) throw new Error(`The drawing has no "${name}"`);
      return [name, joint];
    }),
  ) as Record<Name, SVGGElement>;
}

export function place(joint: Element, x: number, y: number, degrees = 0) {
  joint.setAttribute(
    "transform",
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${degrees.toFixed(2)})`,
  );
}

export function turnAround(
  joint: Element,
  degrees: number,
  x: number,
  y: number,
) {
  joint.setAttribute("transform", `rotate(${degrees.toFixed(2)} ${x} ${y})`);
}

/** Two dots that look at something, and blink. */
export interface Eyes {
  /** `reach` is how far they move, `spin` how far his head is turned. */
  lookAt: (x: number, y: number, reach: number, spin?: number) => void;
  /** Moves them by hand, in the drawing's units. */
  shift: (x: number, y: number) => void;
  blink: (seconds: number) => void;
}

const SHUT_FOR = 0.13;
/** Closer than this many pixels, they move less. */
const FULL_REACH_AT = 150;

export function eyesOf(drawing: Element): Eyes {
  const eyes = [...drawing.querySelectorAll<SVGElement>(".home-eye")];
  let untilBlink = 2;

  const shift = (x: number, y: number) => {
    for (const { style } of eyes) {
      style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    }
  };
  return {
    shift,
    lookAt(x, y, reach, spin = 0) {
      const [one, other] = eyes.map((eye) => eye.getBoundingClientRect());
      const dx =
        x -
        (Math.min(one.left, other.left) + Math.max(one.right, other.right)) / 2;
      const dy =
        y -
        (Math.min(one.top, other.top) + Math.max(one.bottom, other.bottom)) / 2;
      const distance = Math.hypot(dx, dy) || 1;
      const far = clamp(distance / FULL_REACH_AT, 0, 1) * reach;
      const [ex, ey] = [(dx / distance) * far, (dy / distance) * far * 0.9];
      const [cos, sin] = [Math.cos(-spin), Math.sin(-spin)];
      shift(ex * cos - ey * sin, ex * sin + ey * cos);
    },
    blink(seconds) {
      untilBlink -= seconds;
      drawing.classList.toggle("home-blink", untilBlink < SHUT_FOR);
      if (untilBlink < 0) untilBlink = between(2, 5);
    },
  };
}
