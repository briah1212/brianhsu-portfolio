import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { DESKTOP_PHOTOS } from "@/components/mac/config/photos";
import { useWindowStore } from "@/store/windowStore";

const NEXT_MS = 5000;

/** Four pictures, one after the other. Click to open Photos. */
export function PhotosWidget() {
  const openApp = useWindowStore((s) => s.openApp);
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(
      () => setCurrent((index) => (index + 1) % DESKTOP_PHOTOS.length),
      NEXT_MS,
    );
    return () => clearInterval(timer);
  }, [reduceMotion]);

  return (
    <button
      type="button"
      onClick={() => openApp("photos")}
      aria-label={`Open Photos. ${DESKTOP_PHOTOS[current].title}`}
      data-part="photos"
      className="widget col-span-2 bg-[#1b1b1f]"
    >
      {DESKTOP_PHOTOS.map(({ src, fit, position, background }, index) => (
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full transition-opacity duration-900"
          style={{
            objectFit: fit,
            objectPosition: position,
            background,
            opacity: index === current ? 1 : 0,
          }}
        />
      ))}
      <span className="absolute inset-x-0 bottom-2 flex justify-center gap-[5px]">
        {DESKTOP_PHOTOS.map(({ src }, index) => (
          <span
            key={src}
            className={`size-1.5 rounded-full shadow-[0_0_3px_rgba(0,0,0,0.5)] ${
              index === current ? "bg-white" : "bg-white/45"
            }`}
          />
        ))}
      </span>
    </button>
  );
}
