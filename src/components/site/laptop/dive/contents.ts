import type { Drawing } from "@/lib/macArrival";
import { FONT } from "./lockScreen";

/** Draws what a part of the desktop said when someone last saw it. */
export function paintContents(
  context: CanvasRenderingContext2D,
  drawings: readonly Drawing[],
): void {
  for (const drawing of drawings) {
    context.save();
    if (drawing.kind === "box") {
      const { x, y, width, height, radius, color } = drawing;
      context.fillStyle = color;
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.fill();
    } else if (drawing.kind === "path") {
      const path = new Path2D(drawing.path);
      const [a, b, c, d, e, f] = drawing.matrix;
      context.transform(a, b, c, d, e, f);
      if (drawing.fill) {
        context.fillStyle = drawing.fill;
        context.fill(path);
      }
      if (drawing.stroke) {
        context.strokeStyle = drawing.stroke;
        context.lineWidth = drawing.lineWidth;
        context.lineJoin = "round";
        context.lineCap = drawing.isRound ? "round" : "butt";
        context.stroke(path);
      }
    } else {
      const { text, x, middle, width, size, weight, color } = drawing;
      context.font = `${weight} ${size}px ${FONT}`;
      context.fillStyle = color;
      context.textBaseline = "middle";
      // The Mac has another font: its words are as wide as they were there.
      const own = context.measureText(text).width || width;
      context.translate(x, middle);
      context.scale(width / own, 1);
      context.fillText(text, 0, 0);
    }
    context.restore();
  }
}
