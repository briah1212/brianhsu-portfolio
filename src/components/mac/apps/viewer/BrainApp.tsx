"use client";

import type { WindowState } from "@/types";
import { MediaViewer, Picture, type Slide } from "./MediaViewer";
import { ScanSlices } from "./ScanSlices";

const SLIDES: readonly Slide[] = [
  {
    caption:
      "Memory often gets worse with age, and how much the brain's signal varies is one sign of how efficiently it works. We wanted to see how that changes in the same person over time.",
    hint: "Drag to look through a scan. This piece is head motion, the kind of noise I had to remove.",
    render: () => (
      <ScanSlices
        src="/projects/neural-variability/p_ica.webp"
        label="A slice of a brain scan"
      />
    ),
  },
  {
    caption:
      "We compared 59 older adults with themselves, 3 to 5 years apart. The signal varied less the second time (red and yellow), mostly in frontal and parietal areas.",
    hint: "Blue is where it varied more.",
    render: () => (
      <Picture
        src="/projects/neural-variability/p_pls.webp"
        alt="Brain slices with colored patches"
      />
    ),
  },
  {
    caption:
      "Earlier studies saw the same drop between young and older people (yellow and red). Seeing it within the same people points to aging itself, not just differences between the groups.",
    render: () => (
      <Picture
        src="/projects/neural-variability/p_cross.webp"
        alt="Brain slices with red and yellow patches"
      />
    ),
  },
];

export function BrainApp({ window: { isMinimized } }: { window: WindowState }) {
  return (
    <MediaViewer slides={SLIDES} isPaused={isMinimized} captionHeight={112} />
  );
}
