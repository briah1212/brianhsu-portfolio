type Point3 = readonly [number, number, number];
type Point2 = readonly [number, number];

/** One pose per frame. A point the cameras lost is null. The first four are
 * the head, and from the fourth on they run down the back to the tail. */
export type Track = readonly (readonly (Point3 | null)[])[];

const HEAD_LINKS = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
] as const;
const SPINE_START = 3;
const FLOOR = 200;
const FLOOR_STEP = 50;
const FLOOR_COLOR = "rgba(255, 255, 255, 0.13)";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.55)";
const CAMERA_DISTANCE = 900;

const getColor = (joint: number) =>
  `hsl(${joint < SPINE_START ? 210 : 175 - (joint - SPINE_START) * 16}, 85%, 62%)`;

export function drawSkeleton(
  canvas: HTMLCanvasElement,
  pose: Track[number],
  { yaw, tilt }: { yaw: number; tilt: number },
): void {
  const { offsetWidth: width, offsetHeight: height } = canvas;
  const context = canvas.getContext("2d");
  if (!context || !width) return;

  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.lineCap = "butt";

  const zoom = Math.min(width / 440, height / 330);
  const toScreen = ([px, py, pz]: Point3): Point2 => {
    const x = px * Math.cos(yaw) - py * Math.sin(yaw);
    const y = px * Math.sin(yaw) + py * Math.cos(yaw);
    const scale =
      (zoom * CAMERA_DISTANCE) / (CAMERA_DISTANCE - y * Math.cos(tilt));
    return [
      width / 2 + x * scale,
      height * 0.6 + (y * Math.sin(tilt) - pz * Math.cos(tilt)) * scale,
    ];
  };
  const line = (from: Point2, to: Point2, color: string, size: number) => {
    context.strokeStyle = color;
    context.lineWidth = size;
    context.beginPath();
    context.moveTo(...from);
    context.lineTo(...to);
    context.stroke();
  };

  for (let at = -FLOOR; at <= FLOOR; at += FLOOR_STEP) {
    line(toScreen([at, -FLOOR, 0]), toScreen([at, FLOOR, 0]), FLOOR_COLOR, 1);
    line(toScreen([-FLOOR, at, 0]), toScreen([FLOOR, at, 0]), FLOOR_COLOR, 1);
  }

  context.lineCap = "round";
  const joints = pose.map((point) => point && toScreen(point));
  const shadows = pose.map(
    (point) => point && toScreen([point[0], point[1], 0]),
  );
  // Lost points are skipped, so the back stays in one piece.
  const spine = joints.flatMap((joint, i) =>
    joint && i >= SPINE_START ? i : [],
  );
  for (let i = 1; i < spine.length; i++) {
    line(shadows[spine[i - 1]]!, shadows[spine[i]]!, SHADOW_COLOR, 7);
  }
  for (let i = 1; i < spine.length; i++) {
    line(joints[spine[i - 1]]!, joints[spine[i]]!, getColor(spine[i]), 4);
  }
  for (const [a, b] of HEAD_LINKS) {
    const [from, to] = [joints[a], joints[b]];
    if (from && to) line(from, to, getColor(0), 4);
  }
  context.fillStyle = "#ffffff";
  joints.forEach((joint, i) => {
    if (!joint) return;
    context.beginPath();
    context.arc(joint[0], joint[1], i < SPINE_START ? 5 : 4, 0, 2 * Math.PI);
    context.fill();
  });
}
