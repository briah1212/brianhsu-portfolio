import { useEffect, useRef } from "react";

/**
 * The lock screen on the page's picture of the laptop. The picture has only
 * its wallpaper, so that this can tell the time.
 */
export function LockScreen({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let isGone = false;
    let timer: ReturnType<typeof setTimeout>;
    const paint = async () => {
      clearTimeout(timer);
      timer = setTimeout(paint, 60_000 - (Date.now() % 60_000));
      const { paintLockOnPicture } = await import("./dive/lockScreen");
      const canvas = ref.current;
      if (!isGone && canvas?.parentElement) {
        await paintLockOnPicture(canvas, canvas.parentElement).catch(() => {});
      }
    };
    void paint();
    window.addEventListener("resize", paint);
    return () => {
      isGone = true;
      clearTimeout(timer);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`laptop-lock absolute left-0 top-0 max-w-none origin-top-left ${className}`}
    />
  );
}
