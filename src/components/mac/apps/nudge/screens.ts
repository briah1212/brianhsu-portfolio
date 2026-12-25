/** A spot on the screenshot you can press: x, y, width, height in its pixels. */
interface Spot {
  area: readonly [number, number, number, number];
  label: string;
  to: ScreenId;
}

interface Screen {
  /** What the screen says. */
  alt: string;
  spots: readonly Spot[];
  /** The alert the phone sends when it gets here. */
  alert?: { title: string; body: string };
}

export const SCREEN_SIZE = { width: 721, height: 1568 };

export type ScreenId =
  | "home"
  | "trip"
  | "board"
  | "go"
  | "ready"
  | "next"
  | "off"
  | "boardl"
  | "readyb"
  | "off2"
  | "done";

const ok = (to: ScreenId): Spot => ({
  area: [44, 1342, 634, 140],
  label: "OK",
  to,
});

/** A ride from Grand Army Plaza to Bedford Av, one screenshot at a time. */
export const SCREENS: Record<ScreenId, Screen> = {
  home: {
    alt: "Nudge, with a saved trip to Bedford Av",
    spots: [
      {
        area: [29, 493, 663, 138],
        label: "Bedford Av, from Grand Army Plaza",
        to: "trip",
      },
    ],
  },
  trip: {
    alt: "Routes from Grand Army Plaza to Bedford Av",
    spots: [
      { area: [59, 985, 603, 95], label: "Try it as a demo ride", to: "board" },
      { area: [59, 850, 603, 115], label: "Start ride", to: "board" },
      { area: [29, 111, 185, 79], label: "Back to Nudge", to: "home" },
    ],
  },
  board: {
    alt: "Waiting to board the 4",
    spots: [{ area: [36, 215, 649, 300], label: "I boarded the 4", to: "go" }],
  },
  go: {
    alt: "On the 4",
    spots: [{ area: [36, 215, 649, 340], label: "Ride the 4", to: "ready" }],
  },
  ready: {
    alt: "Get ready to get off at 14 St-Union Sq",
    spots: [ok("next")],
    alert: {
      title: "Next stop: 14 St-Union Sq",
      body: "Get ready to get off. Transfer to the L at 14 St-Union Sq.",
    },
  },
  next: {
    alt: "On the 4, one stop from 14 St-Union Sq",
    spots: [{ area: [36, 195, 649, 360], label: "Next stop", to: "off" }],
  },
  off: {
    alt: "Get off now, 14 St-Union Sq",
    spots: [ok("boardl")],
    alert: {
      title: "Get off now: 14 St-Union Sq",
      body: "Transfer to the L at 14 St-Union Sq.",
    },
  },
  boardl: {
    alt: "Waiting to board the L",
    spots: [
      { area: [36, 215, 649, 330], label: "I boarded the L", to: "readyb" },
    ],
  },
  readyb: {
    alt: "Get ready to get off at Bedford Av",
    spots: [ok("off2")],
    alert: {
      title: "Next stop: Bedford Av",
      body: "Get ready to get off. This is your last stop.",
    },
  },
  off2: {
    alt: "Get off now, Bedford Av",
    spots: [ok("done")],
    alert: {
      title: "Get off now: Bedford Av",
      body: "This is your last stop.",
    },
  },
  done: {
    alt: "The ride is over",
    spots: [{ area: [29, 1403, 663, 86], label: "Done", to: "home" }],
  },
};
