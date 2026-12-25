/**
 * How the two worlds hand over when someone steps into the laptop on Home.
 * They share no code and no page, so Home leaves a note in the session and the
 * Mac picks it up, skipping its boot screen.
 */

/** The zoom ends on this and the Mac starts on it, so the load doesn't show. */
export const DARK_WALLPAPER =
  "linear-gradient(145deg, #0f0c29 0%, #1a1a2e 35%, #16213e 70%, #0f3460 100%)";

export const MAC_PATH = "/mac";

const KEY = "from-laptop";

export function announceArrival(): void {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // With storage blocked, the Mac boots as usual.
  }
}

/** Runs in the Mac's page before it first paints. Works once: a reload boots. */
export const ARRIVAL_SCRIPT = `try {
  if (sessionStorage.getItem("${KEY}")) {
    sessionStorage.removeItem("${KEY}");
    document.documentElement.dataset.arrival = "laptop";
  }
} catch {}`;

export const hasArrived = (): boolean =>
  document.documentElement.dataset.arrival === "laptop";
