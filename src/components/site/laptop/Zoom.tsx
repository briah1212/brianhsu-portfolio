import { getSavedTheme, WALLPAPERS } from "@/lib/macArrival";
import { ZOOM_PICTURE } from "./prepareMac";

interface ZoomProps {
  /** Until the picture is there, the page only goes dark. */
  isReady: boolean;
  onEnd: () => void;
}

/** Covers the page and flies into the laptop's screen. */
export function Zoom({ isReady, onEnd }: ZoomProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="laptop-zoom"
      className="fixed inset-0 z-50 animate-[site-fade-in_0.3s_ease-out_both] overflow-hidden bg-night"
    >
      {isReady && (
        <>
          {/* The screen's middle is 31.7% down the picture. */}
          <div className="absolute left-1/2 top-1/2 w-[62%] -translate-x-1/2 -translate-y-[31.7%]">
            <img
              src={ZOOM_PICTURE}
              alt=""
              className="w-full origin-[50%_31.7%] animate-[laptop-zoom_1.5s_cubic-bezier(0.6,0,0.3,1)_both]"
            />
          </div>
          <div
            className="absolute inset-0 animate-[site-fade-in_0.45s_ease-out_1.25s_both]"
            style={{ background: WALLPAPERS[getSavedTheme() ?? "dark"] }}
            onAnimationEnd={onEnd}
          />
        </>
      )}
    </div>
  );
}
