/**
 * How the two worlds hand over when someone steps into the laptop on Home.
 * They share no code and no page, so Home leaves a note in the session and the
 * Mac picks it up, skipping its boot screen.
 */

export const MAC_PATH = "/mac";

export type MacTheme = "light" | "dark";

/** The zoom ends on this and the Mac starts on it, so the load doesn't show. */
export const WALLPAPERS: Record<MacTheme, string> = {
  dark: "linear-gradient(145deg, #0f0c29 0%, #1a1a2e 35%, #16213e 70%, #0f3460 100%)",
  light:
    "linear-gradient(145deg, #e8f4fc 0%, #d4e8f7 30%, #c9dff5 60%, #b8d4f0 100%)",
};

/** Where the Mac keeps the theme someone picked. */
export const THEME_KEY = "portfolio-theme";

export function getSavedTheme(): MacTheme | null {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

const NOTE_KEY = "from-laptop";
/** An older note is from a load that never finished. */
const NOTE_LIFETIME_MS = 20_000;

export function announceArrival(): void {
  try {
    sessionStorage.setItem(NOTE_KEY, String(Date.now()));
  } catch {
    // With storage blocked, the Mac boots as usual.
  }
}

/**
 * Runs in the Mac's page before it first paints. Works once: a reload boots.
 * Leaves the theme to start in on the page, where mac.css finds it.
 */
export const ARRIVAL_SCRIPT = `try {
  const note = Number(sessionStorage.getItem("${NOTE_KEY}"));
  sessionStorage.removeItem("${NOTE_KEY}");
  if (Date.now() - note < ${NOTE_LIFETIME_MS}) {
    document.documentElement.dataset.arrival =
      localStorage.getItem("${THEME_KEY}") === "light" ? "light" : "dark";
  }
} catch {}`;

export const hasArrived = (): boolean =>
  "arrival" in document.documentElement.dataset;
