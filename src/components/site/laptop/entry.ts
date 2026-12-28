/** Sent on `window`, with whether someone is on the way into the laptop. */
export const LAPTOP_ENTRY = "laptop-entry";

export function announceEntry(isEntering: boolean) {
  window.dispatchEvent(new CustomEvent(LAPTOP_ENTRY, { detail: isEntering }));
}
