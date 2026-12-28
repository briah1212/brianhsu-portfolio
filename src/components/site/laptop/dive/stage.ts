import {
  cameraAt,
  PICTURE_WIDTH,
  progressAt,
  ramp,
  roomColorAt,
  veilAt,
} from "./camera";
import type { Camera, Rect, Size } from "./camera";
import { whenIdle } from "./idle";
import { FINAL, GLOW, SCENE, VERTEX } from "./shader";

/** The ribbons are soft enough to be drawn this small. */
const GLOW_SCALE = 0.3;
/** Pixels of the drawing per pixel of the page, by how long a frame takes. */
const RATIOS = [
  { upTo: 7, ratio: 1.5 },
  { upTo: 24, ratio: 1.25 },
  { upTo: Infinity, ratio: 1 },
];
const TEST_FRAMES = 3;
/** Not worth testing any further. */
const HOPELESS_MS = 150;

/** Seconds in: the laptop fills the window, and blurs. */
const BUSIEST_AT = 1.4;

type Picture = ImageBitmap | HTMLCanvasElement;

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
  /** Home's lights are off. */
  isNight: boolean;
  /** The picture over the wallpaper: slid up by this much, and this visible. */
  faceLift: number;
  faceFade: number;
}

export interface Stage {
  /** `detail` is how sharp the laptop is, up to 1. It can change any time. */
  draw: (
    seconds: number,
    laptop: Rect,
    screen: ScreenState,
    detail: number,
  ) => Camera;
  /** Chooses how sharp to draw, from how fast this computer is. */
  tune: (laptop: Rect, screen: ScreenState) => Promise<void>;
  dispose: () => void;
}

/** Which texture is where. The first three are pictures, the rest drawn. */
const UNITS = ["laptop", "mat_", "face", "glow", "scene", "sceneShown"];

type Values = Record<string, number | readonly number[]>;

interface Program {
  use: (values: Values) => void;
}

/** Compiles without holding up the page, where the browser can. */
async function createPrograms(
  gl: WebGL2RenderingContext,
  sources: readonly string[],
): Promise<Program[] | null> {
  const programs = sources.map((source) => {
    const program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, source],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  });

  const background = gl.getExtension("KHR_parallel_shader_compile");
  for (const program of programs) {
    while (
      background &&
      !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR) &&
      !gl.isContextLost()
    ) {
      await new Promise((resolve) => setTimeout(resolve, 8));
    }
    await whenIdle();
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  }

  return programs.map((program) => {
    const places = new Map<string, WebGLUniformLocation | null>();
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let index = 0; index < count; index++) {
      const name = gl.getActiveUniform(program, index)?.name ?? "";
      places.set(name, gl.getUniformLocation(program, name));
    }
    gl.useProgram(program);
    UNITS.forEach((name, unit) => {
      const place = places.get(name);
      if (place) gl.uniform1i(place, unit);
    });
    return {
      use(values) {
        gl.useProgram(program);
        for (const [name, place] of places) {
          const value = values[name];
          if (value === undefined) continue;
          if (typeof value === "number") gl.uniform1f(place, value);
          else if (value.length === 2) gl.uniform2fv(place, value);
          else gl.uniform3fv(place, value);
        }
      },
    };
  });
}

/** Ready to draw, except for the pictures. */
export interface EmptyStage {
  gl: WebGL2RenderingContext;
  programs: Program[];
}

/**
 * The slow part, which needs nothing but a canvas. Null where the browser
 * can't draw it, or only slowly.
 */
export async function openStage(
  canvas: HTMLCanvasElement,
): Promise<EmptyStage | null> {
  const context = canvas.getContext("webgl2", {
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!context || isSoftware(context)) return null;
  const programs = await createPrograms(context, [GLOW, SCENE, FINAL]);
  return programs && { gl: context, programs };
}

export async function createStage(
  { gl, programs }: EmptyStage,
  pictures: { laptop: Picture; mat: Picture; face: Picture; faceScale: number },
): Promise<Stage> {
  const canvas = gl.canvas as HTMLCanvasElement;
  const { TEXTURE_2D: FLAT, CLAMP_TO_EDGE } = gl;
  const [glowProgram, sceneProgram, finalProgram] = programs;
  gl.bindVertexArray(gl.createVertexArray());

  const textures = UNITS.map((_, unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(FLAT, texture);
    gl.texParameteri(FLAT, gl.TEXTURE_WRAP_S, CLAMP_TO_EDGE);
    gl.texParameteri(FLAT, gl.TEXTURE_WRAP_T, CLAMP_TO_EDGE);
    gl.texParameteri(FLAT, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return texture;
  });

  const sharpen = gl.getExtension("EXT_texture_filter_anisotropic");
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const { laptop, mat, face, faceScale } = pictures;
  for (const [unit, picture] of [laptop, mat, face].entries()) {
    await whenIdle();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(FLAT, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(FLAT);
    gl.texParameteri(FLAT, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (sharpen) {
      gl.texParameterf(FLAT, sharpen.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
  }
  await whenIdle();

  const [GLOW_UNIT, SCENE_UNIT, SHOWN_UNIT] = [3, 4, 5];
  const glowBuffer = gl.createFramebuffer();
  const sceneBuffer = gl.createFramebuffer();
  const glowSize: Size = { width: 0, height: 0 };
  let mostRatio = RATIOS[0].ratio;

  /** Makes room for a drawing. Slow, so only when the window changes. */
  function allocate(
    buffer: WebGLFramebuffer | null,
    size: Size,
    units: readonly number[],
  ) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    units.forEach((unit, index) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(FLAT, textures[unit]);
      gl.texStorage2D(FLAT, 1, gl.RGBA8, size.width, size.height);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0 + index,
        FLAT,
        textures[unit],
        0,
      );
    });
    gl.drawBuffers(units.map((_, index) => gl.COLOR_ATTACHMENT0 + index));
  }

  /** What is drawn on may not be read at the same time. */
  function hold(units: readonly number[], isReadable: boolean) {
    for (const unit of units) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(FLAT, isReadable ? textures[unit] : null);
    }
  }

  function fit(view: Size): number {
    const ratio = Math.min(devicePixelRatio || 1, mostRatio);
    const width = Math.round(view.width * ratio);
    const height = Math.round(view.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      Object.assign(canvas, { width, height });
      Object.assign(glowSize, {
        width: Math.max(1, Math.round(width * GLOW_SCALE)),
        height: Math.max(1, Math.round(height * GLOW_SCALE)),
      });
      // Storage has a fixed size, so another size needs other textures.
      for (const unit of [GLOW_UNIT, SCENE_UNIT, SHOWN_UNIT]) {
        gl.deleteTexture(textures[unit]);
        textures[unit] = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(FLAT, textures[unit]);
        gl.texParameteri(FLAT, gl.TEXTURE_WRAP_S, CLAMP_TO_EDGE);
        gl.texParameteri(FLAT, gl.TEXTURE_WRAP_T, CLAMP_TO_EDGE);
        gl.texParameteri(FLAT, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      allocate(glowBuffer, glowSize, [GLOW_UNIT]);
      allocate(sceneBuffer, canvas, [SCENE_UNIT, SHOWN_UNIT]);
    }
    return ratio;
  }

  const lod = (pixels: number) => Math.max(0, Math.log2(pixels));

  function draw(
    seconds: number,
    laptopRect: Rect,
    screen: ScreenState,
    detail: number,
  ): Camera {
    const view = { width: canvas.clientWidth, height: canvas.clientHeight };
    const ratio = fit(view);
    const progress = progressAt(seconds);
    const camera = cameraAt(progress, laptopRect, view);
    const rush =
      (progressAt(seconds + 0.008) - progressAt(seconds - 0.008)) / 0.016;
    // What moves fast is blurred, so it takes fewer pixels.
    const blur = Math.min(0.14, Math.max(0, (rush - 0.8) * 0.05));
    const sharpness = Math.min(
      detail,
      1 - 0.25 * ramp(0.1, 0.5, seconds) - 0.25 * ramp(0.02, 0.1, blur),
    );
    const sceneRatio = ratio * sharpness;
    const { width, height } = canvas;

    const values: Values = {
      eye: camera.eye,
      right: camera.right,
      up: camera.up,
      ahead: camera.ahead,
      lens: camera.lens,
      size: camera.size,
      aim: camera.aim,
      isInside: camera.isInside ? 1 : 0,
      view: [view.width, view.height],
      seconds,
      flown: progress,
      dark: ramp(0.15, 1.2, seconds),
      blur,
      laptopLod: lod(
        (PICTURE_WIDTH / laptopRect.width / sceneRatio) * camera.shrink,
      ),
      sceneUsed: [sharpness, sharpness],
      roomColor: roomColorAt(seconds, screen.isNight).map(
        (value) => value / 255,
      ),
      veil: veilAt(seconds),
      clock: screen.clock,
      calm: screen.calm,
      day: screen.day,
      ring: screen.ring ?? 0,
      hasRing: screen.ring === null ? 0 : 1,
      faceLift: screen.faceLift,
      faceFade: screen.faceFade,
      faceLod: lod((faceScale / ratio) * camera.remaining),
    };
    const paint = (
      program: Program,
      buffer: WebGLFramebuffer | null,
      to: Size,
      scale: number,
    ) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.viewport(0, 0, to.width, to.height);
      program.use({ ...values, ratio: scale });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    hold([GLOW_UNIT, SCENE_UNIT, SHOWN_UNIT], false);
    paint(glowProgram, glowBuffer, glowSize, glowSize.height / view.height);
    if (!camera.isInside) {
      const part = { width: width * sharpness, height: height * sharpness };
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneBuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (camera.bounds) {
        // Blur spreads it a little away from where it is heading.
        const spread = 1 / (1 - blur);
        const [aimX, aimY] = camera.aim;
        const { bounds } = camera;
        const left = aimX + (bounds.x - aimX) * spread;
        const bottom = aimY + (bounds.y + bounds.height - aimY) * spread;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(
          Math.floor(left * sceneRatio) - 2,
          Math.floor((view.height - bottom) * sceneRatio) - 2,
          Math.ceil(bounds.width * spread * sceneRatio) + 4,
          Math.ceil(bounds.height * spread * sceneRatio) + 4,
        );
      }
      paint(sceneProgram, sceneBuffer, part, sceneRatio);
      gl.disable(gl.SCISSOR_TEST);
    }
    hold([GLOW_UNIT, SCENE_UNIT, SHOWN_UNIT], true);
    paint(finalProgram, null, canvas, ratio);
    return camera;
  }

  /** When everything asked for so far is drawn, without holding up the page. */
  async function whenDrawn() {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!fence) return;
    while (
      gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED &&
      !gl.isContextLost()
    ) {
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    gl.deleteSync(fence);
  }

  async function tune(laptopRect: Rect, screen: ScreenState) {
    // The first drawing is slow in every way, and says nothing.
    draw(BUSIEST_AT, laptopRect, screen, 1);
    await whenDrawn();
    const timeFrames = async (count: number) => {
      const start = performance.now();
      for (let frame = 0; frame < count; frame++) {
        draw(BUSIEST_AT + frame / 1000, laptopRect, screen, 1);
      }
      await whenDrawn();
      return (performance.now() - start) / count;
    };
    const once = await timeFrames(1);
    const each = once > HOPELESS_MS ? once : await timeFrames(TEST_FRAMES);
    mostRatio = RATIOS.find(({ upTo }) => each <= upTo)?.ratio ?? 1;
    // Now, and not after the click, because another size is slow at first.
    draw(0, laptopRect, screen, 1);
    await whenDrawn();
  }

  return {
    draw,
    tune,
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
