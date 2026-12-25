import { getSavedTheme, WALLPAPERS } from "@/lib/macArrival";

/** The plain way in, where the dive can't be drawn: a fade. */
export function Curtain({ onClosed }: { onClosed: () => void }) {
  return (
    <div
      aria-hidden="true"
      data-testid="laptop-dive"
      className="fixed inset-0 z-50 animate-[site-fade-in_0.45s_ease-out_both]"
      style={{ background: WALLPAPERS[getSavedTheme() ?? "dark"] }}
      onAnimationEnd={onClosed}
    />
  );
}
