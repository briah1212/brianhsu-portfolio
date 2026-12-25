import { cameraAt, PICTURE_WIDTH, progressAt, ramp } from "./camera";
import type { Camera, Rect, Size } from "./camera";
import { FRAGMENT, VERTEX } from "./shader";

/** The ribbons are soft enough to be drawn this small. */
const GLOW_SCALE = 0.36;
const MAX_RATIO = 1.5;

type Picture = HTMLImageElement | HTMLCanvasElement;

/** Without a graphics card the browser draws it by itself, and it crawls. */
function isSoftware(gl: WebGL2RenderingContext): boolean {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}

/** What is on the laptop's screen, and how much it moves. */
export interface ScreenState {
  /** Runs the ribbons. */
  clock: number;
  /** 0 is ribbons, 1 the still wallpaper. */
  calm: number;
  /** 0 is the dark theme, 1 the light one. */
  day: number;
  /** How far the ring has come, or null without one. */
  ring: number | null;
  /** The picture over the wallpaper: slid up by this much, and this visible. */
  faceLift: number;
  faceFade: number;
}

export interface Stage {
  draw: (
    seconds: number,
    laptop: Rect,
    screen: ScreenState,
    detail: number,
  ) => Camera;
  dispose: () => void;
}

/** Null where the browser can't draw it, or only slowly. */
export function createStage(
  canvas: HTMLCanvasElement,
  pictures: { laptop: Picture; mat: Picture; face: Picture; faceScale: number },
): Stage | null {
  const context = canvas.getContext("webgl2", { antialias: false });
  if (!context || isSoftware(context)) return null;
  const gl: WebGL2RenderingContext = context;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());

  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    if (!places.has(name)) {
      places.set(name, gl.getUniformLocation(program, name));
    }
    return places.get(name) ?? null;
  };
  const set = (name: string, ...values: readonly number[]) => {
    if (values.length === 1) gl.uniform1f(place(name), values[0]);
    else if (values.length === 2) gl.uniform2fv(place(name), values);
    else gl.uniform3fv(place(name), values);
  };

  const sharpen = gl.getExtension("EXT_texture_filter_anisotropic");
  const { TEXTURE_2D: FLAT, CLAMP_TO_EDGE } = gl;
  const addTexture = (unit: number, name: string) => {
    gl.uniform1i(place(name), unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    const texture = gl.createTexture();
    gl.bindTexture(FLAT, texture);
    gl.texParameteri(FLAT, gl.TEXTURE_WRAP_S, CLAMP_TO_EDGE);
    gl.texParameteri(FLAT, gl.TEXTURE_WRAP_T, CLAMP_TO_EDGE);
    return texture;
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const { laptop, mat, face, faceScale } = pictures;
  [laptop, mat, face].forEach((picture, unit) => {
    addTexture(unit, ["laptop", "mat_", "face"][unit]);
    gl.texImage2D(FLAT, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(FLAT);
    gl.texParameteri(FLAT, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (sharpen) {
      gl.texParameterf(FLAT, sharpen.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
  });

  const GLOW_UNIT = 3;
  const glow = addTexture(GLOW_UNIT, "glow");
  gl.texParameteri(FLAT, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const glowBuffer = gl.createFramebuffer();
  const glowSize = { width: 0, height: 0 };

  function fitGlow(width: number, height: number) {
    if (glowSize.width === width && glowSize.height === height) return;
    Object.assign(glowSize, { width, height });
    gl.bindTexture(FLAT, glow);
    gl.texImage2D(
      FLAT,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, glowBuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      FLAT,
      glow,
      0,
    );
  }

  const lod = (pixels: number) => Math.max(0, Math.log2(pixels));

  function draw(
    seconds: number,
    laptopRect: Rect,
    screen: ScreenState,
    detail: number,
  ): Camera {
    const view = { width: canvas.clientWidth, height: canvas.clientHeight };
    const ratio = Math.min(devicePixelRatio || 1, MAX_RATIO) * detail;
    const width = Math.round(view.width * ratio);
    const height = Math.round(view.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      Object.assign(canvas, { width, height });
    }

    const progress = progressAt(seconds);
    const camera = cameraAt(progress, laptopRect, view);
    const rush =
      (progressAt(seconds + 0.008) - progressAt(seconds - 0.008)) / 0.016;

    set("eye", ...camera.eye);
    set("right", ...camera.right);
    set("up", ...camera.up);
    set("ahead", ...camera.ahead);
    set("lens", ...camera.lens);
    set("size", camera.size);
    set("aim", ...camera.aim);
    set("isInside", camera.isInside ? 1 : 0);
    set("view", view.width, view.height);
    set("seconds", seconds);
    set("flown", progress);
    set("dark", ramp(0.15, 1.2, seconds));
    set("blur", Math.min(0.14, Math.max(0, (rush - 0.8) * 0.05)));
    set(
      "laptopLod",
      lod((PICTURE_WIDTH / laptopRect.width / ratio) * camera.shrink),
    );
    set("clock", screen.clock);
    set("calm", screen.calm);
    set("day", screen.day);
    set("ring", screen.ring ?? 0);
    set("hasRing", screen.ring === null ? 0 : 1);
    set("faceLift", screen.faceLift);
    set("faceFade", screen.faceFade);
    set("faceLod", lod((faceScale / ratio) * camera.remaining));

    gl.activeTexture(gl.TEXTURE0 + GLOW_UNIT);
    fitGlow(Math.round(width * GLOW_SCALE), Math.round(height * GLOW_SCALE));
    const paint = (isGlow: boolean, to: Size, scale: number) => {
      gl.bindTexture(FLAT, isGlow ? null : glow);
      gl.bindFramebuffer(gl.FRAMEBUFFER, isGlow ? glowBuffer : null);
      gl.viewport(0, 0, to.width, to.height);
      set("ratio", scale);
      set("isGlowPass", isGlow ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    paint(true, glowSize, glowSize.height / view.height);
    paint(false, { width, height }, ratio);
    return camera;
  }

  return {
    draw,
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
