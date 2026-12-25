import type { MacLayout, MacPart, MacTheme } from "@/lib/macArrival";
import { MAT_DOTS, MAT_PATH, MAT_SIZE } from "../mat";
import type { Size } from "./camera";
import { paintContents } from "./contents";
import { getContext } from "./lockScreen";
import PARTS from "./parts.json";

/** The mat picture reaches past the laptop's: it is wider. The shader knows. */
const MAT_MARGIN = 60;

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  return canvas;
}

export function paintMat(): HTMLCanvasElement {
  const canvas = makeCanvas(
    MAT_SIZE.width + 2 * MAT_MARGIN,
    MAT_SIZE.height + 2 * MAT_MARGIN,
  );
  const context = getContext(canvas);
  const colors = getComputedStyle(document.documentElement);
  const mat = new Path2D(MAT_PATH);
  context.translate(MAT_MARGIN, MAT_MARGIN);
  context.fillStyle = colors.getPropertyValue("--color-sun");
  context.fill(mat);
  context.clip(mat);
  context.fillStyle = colors.getPropertyValue("--color-navy");
  const { gap, from, radius } = MAT_DOTS;
  for (let x = from; x < canvas.width; x += gap) {
    for (let y = from; y < canvas.height; y += gap) {
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      context.fill();
    }
  }
  return canvas;
}

/** Moves a part along with the side of the window it keeps to. */
export function refit(part: MacPart, from: Size, to: Size): MacPart {
  const [wider, taller] = [to.width - from.width, to.height - from.height];
  const { name } = part;
  if (name === "menu-bar") return { ...part, width: to.width };
  if (name.startsWith("item-")) return part;
  if (name === "exit") return { ...part, y: part.y + taller };
  if (name === "chat")
    return { ...part, x: part.x + wider, y: part.y + taller };
  if (name === "dock") {
    return { ...part, x: part.x + wider / 2, y: part.y + taller };
  }
  if (name.startsWith("window-")) {
    return { ...part, x: part.x + wider / 2, y: part.y + taller / 2 };
  }
  return { ...part, x: part.x + wider };
}

interface Cut {
  /** Where its picture is on the sheet, in the sheet's pixels. */
  at: number[];
  /** The picture's size on the desktop. */
  size: number[];
  /** Where the part is in that picture. The rest is its shadow. */
  inset: number[];
}

/** The menu bar's words, which keep to its two ends. */
const BAR_ENDS = [420, 340] as const;

/** The desktop as someone left it, without its wallpaper. */
export function paintDesktop(
  layout: MacLayout,
  view: Size,
  scale: number,
  theme: MacTheme,
  sheet: HTMLImageElement,
): HTMLCanvasElement {
  const canvas = makeCanvas(view.width * scale, view.height * scale);
  const context = getContext(canvas);
  const cuts: Record<string, Cut | undefined> = PARTS[theme];
  context.scale(scale, scale);
  context.imageSmoothingQuality = "high";

  for (const saved of layout.parts) {
    const cut = cuts[saved.name];
    if (!cut) continue;
    const part = refit(saved, layout, view);
    const [atX, atY, atWidth, atHeight] = cut.at;
    if (part.name === "menu-bar") {
      const density = atWidth / cut.size[0];
      const [left, right] = BAR_ENDS;
      const slice = (from: number, width: number, x: number, over: number) =>
        context.drawImage(
          sheet,
          atX + from * density,
          atY,
          width * density,
          atHeight,
          x,
          part.y,
          over,
          part.height,
        );
      const middle = part.width - left - right;
      if (middle > 0) slice(left + 100, 1, left - 0.5, middle + 1);
      slice(0, left, 0, left);
      slice(cut.size[0] - right, right, part.width - right, right);
      // The clock keeps to the right.
      context.save();
      context.translate(part.x + part.width - saved.width, part.y);
      paintContents(context, part.contents);
      context.restore();
      continue;
    }
    const [insetX, insetY, insetWidth, insetHeight] = cut.inset;
    const [stretchX, stretchY] = [
      part.width / insetWidth,
      part.height / insetHeight,
    ];
    context.drawImage(
      sheet,
      atX,
      atY,
      atWidth,
      atHeight,
      part.x - insetX * stretchX,
      part.y - insetY * stretchY,
      cut.size[0] * stretchX,
      cut.size[1] * stretchY,
    );
    context.save();
    context.translate(part.x, part.y);
    paintContents(context, part.contents);
    context.restore();
  }
  return canvas;
}

/** As text, so that it can go along to the Mac. */
export function toDataUrl(canvas: HTMLCanvasElement): Promise<string | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      },
      "image/webp",
      0.9,
    );
  });
}
