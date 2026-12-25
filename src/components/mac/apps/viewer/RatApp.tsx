"use client";

import type { WindowState } from "@/types";
import { Clip } from "./Clip";
import { MediaViewer, Picture, type Slide } from "./MediaViewer";
import { Skeleton } from "./Skeleton";

const ALIGNMENT = "/mac/viewer/alignment.mp4";

const SLIDES: readonly Slide[] = [
  {
    caption: "The task is to reach for one pellet.",
    render: () => (
      <Picture
        src="/projects/3d-rat-pose/l_faces.webp"
        alt="A rat reaching through a slot, seen from three sides"
      />
    ),
  },
  {
    caption:
      "Lining up three cameras. First try: the dots drift off the board.",
    render: (isPlaying) => (
      <Clip
        src={ALIGNMENT}
        from={0}
        to={10}
        label="Three cameras filming a printed board, with drifting dots"
        isPlaying={isPlaying}
      />
    ),
  },
  {
    caption: "Fixed: the dots stay on the corners.",
    render: (isPlaying) => (
      <Clip
        src={ALIGNMENT}
        from={10.12}
        to={20}
        label="Three cameras filming a printed board, with dots on its corners"
        isPlaying={isPlaying}
      />
    ),
  },
  {
    caption: "The same idea on the rat: points along its body, in every view.",
    render: () => (
      <Picture
        src="/projects/3d-rat-pose/l_dlc.webp"
        alt="Two camera views of a rat with colored dots along its body"
      />
    ),
  },
  {
    caption: "Put together, they make one 3D skeleton. Drag to turn it.",
    render: (isPlaying) => (
      <Skeleton label="A moving 3D skeleton of the rat" isPlaying={isPlaying} />
    ),
  },
  {
    caption: "Then the movement is split into short pieces, one color each.",
    render: () => (
      <Picture
        src="/mac/viewer/sequence.webp"
        alt="Colored bands, one color for each kind of movement"
      />
    ),
  },
];

export function RatApp({ window: { isMinimized } }: { window: WindowState }) {
  return (
    <MediaViewer slides={SLIDES} isPaused={isMinimized} captionHeight={64} />
  );
}
