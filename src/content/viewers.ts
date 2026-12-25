import type { MacDemo } from "./projects/types";

/** What a slide shows. Videos play a part of a file, in seconds. */
type Exhibit =
  | { kind: "picture"; src: string }
  | { kind: "video"; src: string; from: number; to: number }
  /** One picture with every slice of a scan in it. */
  | { kind: "scan"; src: string }
  /** The rat's skeleton, which moves and turns. */
  | { kind: "skeleton" };

export type Slide = Exhibit & {
  /** What you see. */
  alt: string;
  caption: string;
  hint?: string;
};

export type ViewerId = Extract<MacDemo, "rat" | "brain">;

const ALIGNMENT = "/mac/viewer/alignment.mp4";

/** The slides in the Mac's two viewers. */
export const VIEWERS: Record<ViewerId, readonly Slide[]> = {
  rat: [
    {
      kind: "picture",
      src: "/projects/3d-rat-pose/l_faces.webp",
      alt: "A rat reaching through a slot, seen from three sides",
      caption: "The task is to reach for one pellet.",
    },
    {
      kind: "video",
      src: ALIGNMENT,
      from: 0,
      to: 10,
      alt: "Three cameras filming a printed board, with drifting dots",
      caption:
        "Lining up three cameras. First try: the dots drift off the board.",
    },
    {
      kind: "video",
      src: ALIGNMENT,
      from: 10.12,
      to: 20,
      alt: "Three cameras filming a printed board, with dots on its corners",
      caption: "Fixed: the dots stay on the corners.",
    },
    {
      kind: "picture",
      src: "/projects/3d-rat-pose/l_dlc.webp",
      alt: "Two camera views of a rat with colored dots along its body",
      caption:
        "The same idea on the rat: points along its body, in every view.",
    },
    {
      kind: "skeleton",
      alt: "A moving 3D skeleton of the rat",
      caption: "Put together, they make one 3D skeleton. Drag to turn it.",
    },
    {
      kind: "picture",
      src: "/mac/viewer/sequence.webp",
      alt: "Colored bands, one color for each kind of movement",
      caption: "Then the movement is split into short pieces, one color each.",
    },
  ],
  brain: [
    {
      kind: "scan",
      src: "/projects/neural-variability/p_ica.webp",
      alt: "A slice of a brain scan",
      caption:
        "Memory often gets worse with age, and how much the brain's signal varies is one sign of how efficiently it works. We wanted to see how that changes in the same person over time.",
      hint: "Drag to look through a scan. This piece is head motion, the kind of noise I had to remove.",
    },
    {
      kind: "picture",
      src: "/projects/neural-variability/p_pls.webp",
      alt: "Brain slices with colored patches",
      caption:
        "We compared 59 older adults with themselves, 3 to 5 years apart. The signal varied less the second time (red and yellow), mostly in frontal and parietal areas.",
      hint: "Blue is where it varied more.",
    },
    {
      kind: "picture",
      src: "/projects/neural-variability/p_cross.webp",
      alt: "Brain slices with red and yellow patches",
      caption:
        "Earlier studies saw the same drop between young and older people (yellow and red). Seeing it within the same people points to aging itself, not just differences between the groups.",
    },
  ],
};
