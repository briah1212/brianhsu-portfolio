import { create } from "zustand";

/** What the visitor finds in it: things copied while building the projects. */
const SAMPLES = [
  "Next stop, Times Square. Get ready.",
  "func nextStop(after station: Station) -> Station?",
  "https://developer.apple.com/documentation/swiftdata",
  "#F2D96B",
  "SELECT station_id, median(run_seconds) FROM runs GROUP BY 1",
  "https://en.wikipedia.org/wiki/Particle_filter",
];
const MAX_CLIPS = 1000;

interface ClipboardStore {
  /** Newest first. */
  clips: readonly string[];
  isOpen: boolean;
  /** Adds what was just copied. The same thing twice in a row counts once. */
  add: (text: string) => void;
  open: () => void;
  close: () => void;
}

export const useClipboardStore = create<ClipboardStore>((set) => ({
  clips: SAMPLES,
  isOpen: false,
  add: (text) =>
    set(({ clips }) =>
      text === clips[0] ? {} : { clips: [text, ...clips].slice(0, MAX_CLIPS) },
    ),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
