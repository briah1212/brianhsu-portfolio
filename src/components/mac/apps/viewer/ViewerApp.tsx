"use client";

import { VIEWERS, type Slide, type ViewerId } from "@/content/viewers";
import type { WindowState } from "@/types";
import { Clip } from "./Clip";
import { MediaViewer } from "./MediaViewer";
import { ScanSlices } from "./ScanSlices";
import { Skeleton } from "./Skeleton";

/** Room for the longest caption, so the pictures don't jump between slides. */
const CAPTION_HEIGHT: Record<ViewerId, number> = { rat: 64, brain: 112 };

function Exhibit({ slide, isPlaying }: { slide: Slide; isPlaying: boolean }) {
  switch (slide.kind) {
    case "picture":
      return (
        <img
          src={slide.src}
          alt={slide.alt}
          draggable={false}
          className="absolute top-4 left-17 h-[calc(100%-24px)] w-[calc(100%-136px)] object-contain"
        />
      );
    case "video":
      return <Clip {...slide} isPlaying={isPlaying} />;
    case "scan":
      return <ScanSlices {...slide} />;
    case "skeleton":
      return <Skeleton {...slide} isPlaying={isPlaying} />;
  }
}

export function ViewerApp({ window: win }: { window: WindowState }) {
  const id = win.appId as ViewerId;
  return (
    <MediaViewer
      slides={VIEWERS[id]}
      isPaused={win.isMinimized}
      captionHeight={CAPTION_HEIGHT[id]}
      renderSlide={(slide, isPlaying) => (
        <Exhibit slide={slide} isPlaying={isPlaying} />
      )}
    />
  );
}
