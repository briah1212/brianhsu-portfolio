import { cameraAt } from "./camera";
import type { Camera, Size } from "./camera";

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const viewSize = (): Size => ({
  width: innerWidth,
  height: innerHeight,
});

export function getContext(
  canvas: HTMLCanvasElement,
): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  return context;
}

export async function loadPicture(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

let mascot: Promise<HTMLImageElement> | undefined;
export const loadMascot = () =>
  (mascot ??= loadPicture("/site/mascot-small.webp").catch((error) => {
    // The next one tries again.
    mascot = undefined;
    throw error;
  }));

/** A lock screen with the time on it, as it looks in a window of this size. */
export function paintLockScreen(
  canvas: HTMLCanvasElement,
  view: Size,
  scale: number,
  mascot: HTMLImageElement,
): void {
  canvas.width = Math.round(view.width * scale);
  canvas.height = Math.round(view.height * scale);
  const context = getContext(canvas);
  const unit = Math.min(1, view.height / 760, view.width / 560);
  const x = view.width / 2;
  const now = new Date();
  const write = (text: string, y: number, size: number) => {
    context.font = `600 ${size * unit}px ${FONT}`;
    context.fillText(text, x, y);
  };

  context.scale(scale, scale);
  context.textAlign = "center";
  context.fillStyle = "#fff";
  context.shadowColor = "rgb(8 10 40 / 0.35)";
  context.shadowBlur = 24 * scale;
  context.globalAlpha = 0.94;
  write(
    now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }),
    92 * unit,
    22,
  );
  const time = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  write(time.replace(/\s?[AP]M$/, ""), 206 * unit, 124);

  const radius = 34 * unit;
  const y = view.height - 150 * unit;
  context.globalAlpha = 1;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fillStyle = "#cfe3ee";
  context.fill();
  context.shadowBlur = 0;
  context.save();
  context.clip();
  const { naturalWidth, naturalHeight } = mascot;
  const fit = (radius * 1.72) / Math.max(naturalWidth, naturalHeight);
  context.drawImage(
    mascot,
    x - (naturalWidth * fit) / 2,
    y - (naturalHeight * fit) / 2 + radius * 0.1,
    naturalWidth * fit,
    naturalHeight * fit,
  );
  context.restore();
  context.fillStyle = "#fff";
  write("Brian Hsu", y + radius + 27 * unit, 17);
}

/**
 * Puts the lock screen's words on the page's picture of the laptop. The
 * picture has none, because they tell the time.
 */
export async function paintLockOnPicture(
  canvas: HTMLCanvasElement,
  picture: HTMLElement,
): Promise<void> {
  paintLockScreen(canvas, viewSize(), 1, await loadMascot());
  const { offsetWidth: width, offsetHeight: height } = picture;
  if (width === 0) return;
  const view = viewSize();
  const camera = cameraAt(0, { x: 0, y: 0, width, height }, view);
  canvas.style.transform = toMatrix(view, camera);
}

/** The CSS that lays a picture as large as the window on the laptop's screen. */
function toMatrix(
  view: Size,
  { eye, right, up, ahead, lens, size }: Camera,
): string {
  // Where a point (x, y) of the picture lands is (row 1, row 2) / row 3, and
  // each row is linear in x and y. So three rows make the whole matrix.
  const middle = [0, 0.15554, 0.11544];
  const across = [1 / size, 0, 0];
  const down = [0, -0.3746 / size, -0.9272 / size];
  const corner = middle.map(
    (m, i) =>
      m - (across[i] * view.width) / 2 - (down[i] * view.height) / 2 - eye[i],
  );
  const dot = (a: readonly number[], b: readonly number[]) =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const [scale, centerX, centerY] = lens;
  const column = (v: readonly number[]) => {
    const depth = dot(v, ahead) * scale;
    return [
      dot(v, right) + centerX * depth,
      -dot(v, up) + centerY * depth,
      depth,
    ];
  };
  const [a, b, c] = [column(across), column(down), column(corner)];
  const k = 1 / c[2];
  return `matrix3d(${[
    [a[0], a[1], 0, a[2]],
    [b[0], b[1], 0, b[2]],
    [0, 0, 1, 0],
    [c[0], c[1], 0, c[2]],
  ]
    .flat()
    .map((n, i) => (i === 10 ? 1 : n * k).toFixed(9))
    .join(",")})`;
}
