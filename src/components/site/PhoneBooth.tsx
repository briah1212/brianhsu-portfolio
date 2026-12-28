import Image from "next/image";

/** The whole collage, in the units the stickers below are placed in. */
const SIZE = { width: 1500, height: 1560 };

interface Sticker {
  name: string;
  /** Left, top, width and height. */
  at: readonly [x: number, y: number, width: number, height: number];
  className?: string;
}

/** Back to front. Photos, cut out with a white edge. */
const STICKERS: readonly Sticker[] = [
  { name: "plane", at: [196, 6, 348, 276], className: "booth-plane" },
  { name: "liberty", at: [104, 322, 561, 1173], className: "booth-liberty" },
  { name: "booth", at: [511, 26, 985, 1504] },
  { name: "cab", at: [6, 1276, 776, 280], className: "booth-cab" },
];

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** Me on the phone in a red phone booth, with New York around it. */
export function PhoneBooth({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Me on the phone in a red phone booth, with the Statue of Liberty, a yellow cab and a plane around it"
      className={`relative overflow-x-clip ${className ?? ""}`}
      style={{ aspectRatio: `${SIZE.width} / ${SIZE.height}` }}
    >
      {STICKERS.map(
        ({ name, at: [x, y, width, height], className: motion }) => (
          <Image
            key={name}
            src={`/site/contact/${name}.webp`}
            alt=""
            width={width}
            height={height}
            sizes={`${Math.ceil((width / SIZE.width) * 540)}px`}
            preload
            className={`absolute h-auto max-w-none drop-shadow-[0_4px_0_var(--color-navy)] ${motion ?? ""}`}
            style={{
              left: percent(x, SIZE.width),
              top: percent(y, SIZE.height),
              width: percent(width, SIZE.width),
            }}
          />
        ),
      )}
    </div>
  );
}
