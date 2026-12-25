/**
 * Draws the laptop on its mat, and the world on its screen, in three steps:
 * GLOW, SCENE and FINAL. The laptop is two
 * flat shapes in 3D, the base and the lid, wearing the page's own picture of
 * it, projected from the camera it was rendered with (SEEN_FROM). So the first
 * frame is the laptop on the page, and the camera can go anywhere from there.
 */
export const VERTEX = `#version 300 es
void main() {
  vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v * 2. - 1., 0., 1.);
}`;

/** What the three pictures share. Each adds a main of its own below. */
const SHARED = `#version 300 es
precision highp float;

// The screen's middle, and its directions.
const vec3 C = vec3(0., .15554, .11544);
const vec3 UP = vec3(0., .3746, .9272);
const vec3 N = vec3(0., -.9272, .3746);
const vec2 HALF = vec2(.1512, .0982);
const mat4 SEEN_FROM = mat4(
  2.355550528, .699401677, .502725899, .502715826,
  -1.472219467, 1.119042039, .804361284, .804345191,
  0., 3.952176094, -.316717029, -.316710681,
  .088332966, -.403078526, .953276932, .973257661);

uniform vec3 eye, right, up, ahead;
uniform vec3 lens;          // world units per pixel, and the pixel it looks at
uniform vec2 view, aim;     // the window, and where the screen's middle is in it
uniform float size;         // pixels per world unit, once landed
uniform float ratio, seconds, flown, dark, blur, laptopLod;
uniform float isInside;
uniform float clock, calm, day, ring, hasRing;
uniform float faceLift, faceFade, faceLod;
uniform sampler2D laptop, mat_, face, glow, scene, sceneShown;
uniform vec2 sceneUsed;
uniform vec3 roomColor;
uniform float veil;

float toEdge(vec2 l) {
  vec2 e = abs(l) - HALF + .004;
  return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .004;
}
float random(vec2 x) {
  vec3 q = fract(vec3(x.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 x) {
  vec2 i = floor(x), f = fract(x);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x),
             mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}

// The Mac's wallpaper, the same as WALLPAPERS in macArrival.ts.
vec3 glowAt(vec3 c, vec2 g, vec2 at, vec3 tint, float alpha, float reach) {
  vec2 p = (at - .5) * view, far = abs(p) + .5 * view;
  return mix(c, tint, alpha * max(0., 1. - length(g - p) / (reach * length(far))));
}
vec3 wallpaper(vec2 g) {
  const vec2 dir = vec2(.57358, .81915);
  float t = clamp(dot(g, dir) / dot(view, dir) + .5, 0., 1.);
  vec3 night = t < .35 ? mix(vec3(15, 12, 41), vec3(26, 26, 46), t / .35)
    : t < .7 ? mix(vec3(26, 26, 46), vec3(22, 33, 62), (t - .35) / .35)
    : mix(vec3(22, 33, 62), vec3(15, 52, 96), (t - .7) / .3);
  vec3 sky = t < .3 ? mix(vec3(232, 244, 252), vec3(212, 232, 247), t / .3)
    : t < .6 ? mix(vec3(212, 232, 247), vec3(201, 223, 245), (t - .3) / .3)
    : mix(vec3(201, 223, 245), vec3(184, 212, 240), (t - .6) / .4);
  vec3 c = mix(night, sky, day);
  c = glowAt(c, g, vec2(.4, .4), vec3(175, 82, 222), .045, .4);
  c = glowAt(c, g, vec2(.8, .2), vec3(90, 200, 250), .06, .5);
  c = glowAt(c, g, vec2(.2, .8), vec3(120, 119, 198), .09, .5);
  return c / 255.;
}

// The ring that crosses the screen as you go through the glass.
vec2 ripple(vec2 g, out float light) {
  float d = length(g) - ring * length(view) * .7;
  light = hasRing * exp(-d * d / 16000.) * (1. - ring) * smoothstep(0., .12, ring);
  return g - g / max(length(g), 1.) * light * 46. * sin(clamp(d * .018, -3.14, 3.14));
}

// The wallpaper awake: long ribbons of light. calm brings it to rest.
vec3 ribbons(vec2 g) {
  vec3 base = wallpaper(g);
  if (calm >= 1.) return base;
  vec2 x = mat2(.92, .39, -.39, .92) * g / (size * HALF.y * 1.84);
  float s = clock * .22;
  float bend = (noise(x * vec2(1.1, .7) + vec2(s * .5, 2.)) - .5) * 1.1
    + (noise(x * vec2(1.9, 1.1) + vec2(-s * .4, 9.)) - .5) * .42;
  vec3 night = base * 1.1, sky = base;
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float y = x.y * (1.25 + .18 * k) + bend * (1. + .22 * k)
      + .19 * sin(x.x * (1.5 + .4 * k) + s * (1. + .3 * k) + k * 1.9) - .5 + k * .33;
    float body = exp(-y * y * (9. + 3. * k)), edge = exp(-abs(y) * (16. + 5. * k));
    float pulse = .72 + .28 * sin(x.x * 1.3 + k * 2.1 + s);
    vec3 tint = i == 0 ? vec3(.10, .38, .86) : i == 1 ? vec3(.40, .27, .86)
      : i == 2 ? vec3(.08, .30, .74) : vec3(.52, .30, .80);
    night += tint * (body * .40 + edge * .16) * pulse;
    sky = mix(sky, i == 0 ? vec3(.45, .71, .98) : i == 1 ? vec3(.70, .66, .98)
      : i == 2 ? vec3(.52, .80, .98) : vec3(.84, .72, .97), (body * .55 + edge * .2) * pulse);
  }
  night /= 1. + .22 * night;
  night *= 1. - .2 * dot(x, x);
  return mix(mix(night, sky, day), base, calm);
}

vec4 worn(sampler2D picture, vec3 at, vec2 from, vec2 span, float lod) {
  vec4 c = SEEN_FROM * vec4(at, 1.);
  vec2 u = (vec2((c.x / c.w + 1.) * 1200., (1. - c.y / c.w) * 800.) - from) / span;
  if (c.w < 0. || min(u.x, u.y) < 0. || max(u.x, u.y) > 1.) return vec4(0.);
  return textureLod(picture, u, lod);
}
vec4 wornLaptop(vec3 at) {
  return worn(laptop, at, vec2(497., 237.), vec2(1478., 1186.), laptopLod);
}

vec3 rayTo(vec2 px) {
  return ahead + (px.x - lens.y) * lens.x * right - (px.y - lens.z) * lens.x * up;
}
vec2 onGlass(vec3 at) { return vec2(at.x, dot(at - C, UP)); }
float notchAt(vec2 l) {
  return smoothstep(.0006, -.0006, length(max(vec2(abs(l.x) - .0172, .0874 - l.y), 0.)) - .0022);
}

// What the picture has on the screen, which the first moments fade out of.
vec3 pictured = vec3(0.);

// The laptop and its mat. shown is how much of the screen's own world is here.
vec4 room(vec2 px, out float shown) {
  vec3 ray = rayTo(px);
  vec4 c = vec4(0.);
  shown = 0.;

  float ground = -eye.z / ray.z;
  if (ground > 0.) {
    vec3 at = eye + ray * ground;
    c = worn(mat_, at, vec2(437.88, 177.88), vec2(1596.24, 1412.96), laptopLod);
    float shadow = smoothstep(.05, -.02, length(max(abs(at.xy) - vec2(.150, .104), 0.)));
    c.rgb *= mix(vec3(1.), vec3(.10, .11, .22), dark) * (1. - .35 * shadow * smoothstep(0., .5, seconds));
  }

  vec3 a = (vec3(-.1566, -.1109, 0.) - eye) / ray, b = (vec3(.1566, .1109, .0126) - eye) / ray;
  vec3 lo = min(a, b), hi = max(a, b);
  float enter = max(max(lo.x, lo.y), lo.z), leave = min(min(hi.x, hi.y), hi.z), nearest = 1e9;
  if (enter < leave && enter > 0.) {
    nearest = enter;
    vec3 at = eye + ray * enter;
    vec4 base = wornLaptop(at);
    // In the dark, the keyboard is lit by the screen.
    float lit = step(.0120, at.z) * exp(-(.1109 - at.y) * 15.) * exp(-at.x * at.x * 36.) * dark;
    vec3 shine = mix(vec3(.16, .22, .62), vec3(.42, .52, .66), day);
    base.rgb = base.rgb * mix(1., .5, dark)
      + base.a * lit * (shine * .5 + base.rgb * mix(vec3(.5, .7, 1.9), vec3(1.3), day) * 1.6);
    c = base + c * (1. - base.a);
  }

  float glass = dot(C - eye, N) / dot(ray, N);
  vec3 at = eye + ray * glass;
  vec2 l = onGlass(at);
  if (glass > 0. && glass < nearest && abs(l.x) < .158 && l.y > -.121 && l.y < .106) {
    vec4 lid = wornLaptop(at);
    float edge = toEdge(l), on = smoothstep(.0008, -.0008, edge);
    float body = smoothstep(.0006, -.0006, length(max(abs(l + vec2(0., .00575)) - vec2(.147, .10125), 0.)) - .008);
    lid.rgb *= mix(1., .6, dark);
    lid = max(lid, vec4(vec3(.012), 1.) * body * smoothstep(.02, .3, flown));
    if (edge < .0012) {
      pictured = lid.rgb;
      // Around the screen's own world, the picture's must not shine through.
      lid = mix(lid, vec4(vec3(.006), 1.), smoothstep(0., .12, seconds));
    }
    lid.rgb += lid.a * mix(vec3(.16, .22, .62), vec3(.4, .5, .62), day) * exp(-abs(edge) / .0022) * .16 * dark;
    c = lid + c * (1. - lid.a);
    shown = on * (1. - notchAt(l) * (1. - smoothstep(.40, .62, flown)));
    c *= 1. - shown;
  }
  return c;
}

vec2 pixel() { return vec2(gl_FragCoord.x, view.y * ratio - gl_FragCoord.y) / ratio; }
float grainAt() { return random(gl_FragCoord.xy + fract(seconds) * 61.); }
vec2 glassUnder(vec2 px) {
  vec3 ray = rayTo(px);
  return onGlass(eye + ray * dot(C - eye, N) / dot(ray, N));
}
`;

/** The ribbons. They are soft, so this is drawn small. */
export const GLOW = `${SHARED}
out vec4 color;
void main() {
  vec2 l = glassUnder(pixel());
  float light;
  bool isSeen = isInside > .5 || toEdge(l) < .012;
  color = vec4(isSeen ? ribbons(ripple(vec2(l.x, -l.y) * size, light)) : vec3(0.), 1.);
}`;

/** The laptop on its mat, and how much of the screen's own world shows. */
export const SCENE = `${SHARED}
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 coverage;
void main() {
  vec2 px = pixel(), l = glassUnder(px);
  float shown = 0., part;
  vec4 c = vec4(0.);
  // Between a point on the glass and its middle all is glass, so nothing blurs.
  if (flown > .4 && toEdge(l) < -.0012 && (abs(l.x) > .021 || l.y < .084 || flown > .62)) {
    shown = 1.;
  } else if (blur > .003) {
    float grain = grainAt();
    for (int i = 0; i < 8; i++) {
      c += room(px + (aim - px) * blur * (float(i) + grain) / 8., part);
      shown += part;
    }
    c /= 8.;
    shown /= 8.;
  } else {
    c = room(px, shown);
    c.rgb += pictured * shown * (1. - smoothstep(0., .3, seconds));
  }
  color = c;
  coverage = vec4(shown);
}`;

/** All of it together, with what is on the screen as sharp as can be. */
export const FINAL = `${SHARED}
out vec4 color;
void main() {
  vec2 px = pixel(), at = gl_FragCoord.xy / (view * ratio);
  float shown = 1.;
  vec4 c = vec4(0.);
  if (isInside < .5) {
    c = texture(scene, at * sceneUsed);
    shown = texture(sceneShown, at * sceneUsed).r;
  }

  if (shown > 0.) {
    float light;
    vec2 l = glassUnder(px), flat_ = vec2(l.x, -l.y) * size, g = ripple(flat_, light);
    vec3 world = texture(glow, at).rgb * smoothstep(0., .3, seconds);
    // Bent less than the light, so that it stays readable.
    vec2 u = .5 + (mix(flat_, g, .4) + vec2(0., faceLift * view.y)) / view;
    if (faceFade > 0. && min(u.x, u.y) > 0. && max(u.x, u.y) < 1.) {
      vec4 on = textureLod(face, u, faceLod) * faceFade;
      world = world * (1. - on.a) + on.rgb;
    }
    world += mix(vec3(.40, .50, 1.) * .26, vec3(.12), day) * light;
    c += vec4(world, 1.) * shown;
  }

  float bare = 1. - c.a;
  // Fading the page itself would be slow. This looks the same.
  c += vec4(roomColor, 1.) * veil * bare;

  // The screen's light in the dark room.
  vec2 q = (px - aim) / view.y;
  c.rgb += mix(vec3(.10, .14, .42), vec3(.20, .26, .36), day) * dark
    * exp(-dot(q, q) * 4.5 / max(.12, flown * flown * 6.)) * bare * .9;
  color = vec4(c.rgb + (grainAt() - .5) / 255. * c.a, c.a);
}`;
