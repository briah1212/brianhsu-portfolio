import type { Drawing } from "@/lib/macArrival";

type Place = (box: DOMRect) => { x: number; y: number };

function readTexts(element: Element, scale: number, place: Place): Drawing[] {
  const drawings: Drawing[] = [];
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || parent.closest(".sr-only")) continue;
    const { color, fontSize, fontWeight, textTransform } =
      getComputedStyle(parent);
    // Word by word, because a line can break anywhere between them.
    for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const box = range.getBoundingClientRect();
      const { x, y } = place(box);
      drawings.push({
        kind: "text",
        text: textTransform === "uppercase" ? word.toUpperCase() : word,
        x,
        middle: y + box.height / 2,
        width: box.width,
        size: parseFloat(fontSize) * scale,
        weight: fontWeight,
        color,
      });
    }
  }
  return drawings;
}

function readBoxes(element: Element, scale: number, place: Place): Drawing[] {
  return [...element.querySelectorAll("*")].flatMap((child) => {
    const { backgroundColor, borderTopLeftRadius } = getComputedStyle(child);
    const box = child.getBoundingClientRect();
    if (
      box.width <= 1 ||
      /^rgba\(.* 0\)$|^transparent$/.test(backgroundColor)
    ) {
      return [];
    }
    return {
      kind: "box" as const,
      ...place(box),
      width: box.width,
      height: box.height,
      radius: parseFloat(borderTopLeftRadius) * scale,
      color: backgroundColor,
    };
  });
}

function readShapes(element: Element, place: Place): Drawing[] {
  const shapes = element.querySelectorAll<SVGGeometryElement>("path, circle");
  return [...shapes].flatMap((shape) => {
    const matrix = shape.getScreenCTM();
    if (!matrix) return [];
    const { a, b, c, d, e, f } = matrix;
    const { x, y } = place(new DOMRect(e, f));
    const { fill, stroke, strokeWidth, strokeLinecap } =
      getComputedStyle(shape);
    return {
      kind: "path" as const,
      path: shape.getAttribute("d") ?? toPath(shape as SVGCircleElement),
      matrix: [a, b, c, d, x, y],
      fill: fill === "none" ? null : fill,
      stroke: stroke === "none" ? null : stroke,
      lineWidth: parseFloat(strokeWidth),
      isRound: strokeLinecap === "round",
    };
  });
}

function toPath({ cx, cy, r }: SVGCircleElement): string {
  const [x, y, radius] = [cx, cy, r].map(({ baseVal }) => baseVal.value);
  const half = `a${radius} ${radius} 0 1 0`;
  return `M${x - radius} ${y}${half} ${2 * radius} 0${half} ${-2 * radius} 0z`;
}

/**
 * What a part of the desktop says right now, such as the weather, so that Home
 * can draw it. Only what is marked data-live: the rest is in its picture.
 */
export function readContents(part: HTMLElement): Drawing[] {
  const live = part.matches("[data-live]")
    ? part
    : part.querySelector("[data-live]");
  if (!live) return [];
  const origin = part.getBoundingClientRect();
  const scale = origin.width / part.offsetWidth || 1;
  const place: Place = ({ x, y }) => ({ x: x - origin.x, y: y - origin.y });
  return [
    ...readBoxes(live, scale, place),
    ...readShapes(live, place),
    ...readTexts(live, scale, place),
  ];
}
