/** Sent on `window` when someone pulls the cord. */
export const LIGHTS = "home-lights";

const page = () => document.documentElement;

export const areLightsOff = () => page().dataset.lights === "off";

export function switchLights() {
  if (areLightsOff()) delete page().dataset.lights;
  else page().dataset.lights = "off";
  window.dispatchEvent(new Event(LIGHTS));
}

/** Other pages have no cord, so they are never in the dark. */
export function resetLights() {
  delete page().dataset.lights;
}
