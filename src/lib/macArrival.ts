/**
 * How the two worlds hand over when someone steps into the laptop on Home.
 * They share no code and no page, so Home leaves a note in the session and the
 * Mac picks it up, skipping its boot screen.
 */

export const MAC_PATH = "/mac";

export type MacTheme = "light" | "dark";

/** Soft spots of color over the wallpaper, the same in both themes. */
const GLOWS = [
  "radial-gradient(circle at 20% 80%, rgb(120 119 198 / 0.09) 0%, transparent 50%)",
  "radial-gradient(circle at 80% 20%, rgb(90 200 250 / 0.06) 0%, transparent 50%)",
  "radial-gradient(circle at 40% 40%, rgb(175 82 222 / 0.045) 0%, transparent 40%)",
].join(", ");

/**
 * The way in ends on this and the Mac starts on it, so the load doesn't show.
 * The laptop's shader draws the same (dive/shader.ts): change them together.
 */
export const WALLPAPERS: Record<MacTheme, string> = {
  dark: `${GLOWS}, linear-gradient(145deg, #0f0c29 0%, #1a1a2e 35%, #16213e 70%, #0f3460 100%)`,
  light: `${GLOWS}, linear-gradient(145deg, #e8f4fc 0%, #d4e8f7 30%, #c9dff5 60%, #b8d4f0 100%)`,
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
const PICTURE_KEY = "from-laptop-picture";
const LAYOUT_KEY = "mac-layout";
/** An older note is from a load that never finished. */
const NOTE_LIFETIME_MS = 20_000;

/** A piece of a widget, placed from the widget's own corner. */
export type Drawing =
  | {
      kind: "text";
      text: string;
      x: number;
      middle: number;
      width: number;
      size: number;
      weight: string;
      color: string;
    }
  | {
      kind: "box";
      x: number;
      y: number;
      width: number;
      height: number;
      radius: number;
      color: string;
    }
  | {
      kind: "path";
      path: string;
      matrix: number[];
      fill: string | null;
      stroke: string | null;
      lineWidth: number;
      isRound: boolean;
    };

/** Something on the desktop, by its data-part, and where it is. */
export interface MacPart {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** What it says, where that changes from day to day. */
  contents: Drawing[];
}

/** The desktop, from back to front, in a window of this size. */
export interface MacLayout {
  width: number;
  height: number;
  parts: MacPart[];
}

/** The Mac keeps this, so that Home's laptop can show it to who comes back. */
export function rememberMac(layout: MacLayout): void {
  try {
    sessionStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    // Without it, Home shows the laptop locked.
  }
}

export function recallMac(): MacLayout | null {
  try {
    return JSON.parse(sessionStorage.getItem(LAYOUT_KEY) ?? "null");
  } catch {
    return null;
  }
}

/**
 * Runs in Home before it first paints: someone who has been in the Mac finds
 * its desktop on the laptop. site.css picks the picture.
 */
export const LAPTOP_SCRIPT = `try {
  if (sessionStorage.getItem("${LAYOUT_KEY}")) {
    document.documentElement.dataset.laptop =
      localStorage.getItem("${THEME_KEY}") === "light" ? "light" : "dark";
  }
} catch {}`;

/**
 * `desktop` is a picture of the desktop the way in ended on. The Mac shows it
 * until its own is there. Without one, the Mac wakes up on its wallpaper.
 */
export function announceArrival(desktop: string | null = null): void {
  try {
    sessionStorage.setItem(NOTE_KEY, String(Date.now()));
    if (desktop) sessionStorage.setItem(PICTURE_KEY, desktop);
    else sessionStorage.removeItem(PICTURE_KEY);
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
  const picture = sessionStorage.getItem("${PICTURE_KEY}");
  sessionStorage.removeItem("${NOTE_KEY}");
  sessionStorage.removeItem("${PICTURE_KEY}");
  if (Date.now() - note < ${NOTE_LIFETIME_MS}) {
    const { dataset, style } = document.documentElement;
    dataset.arrival =
      localStorage.getItem("${THEME_KEY}") === "light" ? "light" : "dark";
    if (picture) {
      dataset.desktop = "ready";
      style.setProperty("--arrival-desktop", 'url("' + picture + '")');
    }
  }
} catch {}`;

export const hasArrived = (): boolean =>
  "arrival" in document.documentElement.dataset;

/** The way in already showed the desktop, so it is simply there. */
export const isDesktopShown = (): boolean =>
  "desktop" in document.documentElement.dataset;
