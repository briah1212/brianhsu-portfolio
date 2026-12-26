import Image from "next/image";

/** The whole sticker, in the units the layers below are placed in. */
const SIZE = { width: 1490, height: 1560 };

interface Layer {
  name: string;
  /** Left, top, width and height. */
  at: readonly [x: number, y: number, width: number, height: number];
  className?: string;
}

const PLANE: Layer = {
  name: "plane",
  at: [165, 0, 347, 226],
  className: "booth-plane",
};

const LIBERTY: readonly Layer[] = [
  { name: "liberty", at: [8, 262, 610, 962] },
  { name: "flame", at: [20, 298, 90, 153], className: "booth-flame" },
];

const FRONT: readonly Layer[] = [
  { name: "booth", at: [515, 30, 954, 1433] },
  { name: "me", at: [730, 325, 496, 1067] },
  { name: "cab", at: [610, 1150, 675, 398], className: "booth-cab" },
];

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

function Sticker({ name, at: [x, y, width, height], className }: Layer) {
  return (
    <Image
      src={`/site/contact/${name}.webp`}
      alt=""
      width={width}
      height={height}
      sizes={`${Math.ceil((width / SIZE.width) * 540)}px`}
      preload
      className={`absolute h-auto max-w-none ${className ?? ""}`}
      style={{
        left: percent(x, SIZE.width),
        top: percent(y, SIZE.height),
        width: percent(width, SIZE.width),
      }}
    />
  );
}

/** Me on the phone, in front of a drawn booth, with New York around it. */
export function PhoneBooth({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Me on the phone in a red phone booth, with the Statue of Liberty, a yellow cab and a plane around it"
      className={`relative overflow-x-clip ${className ?? ""}`}
      style={{ aspectRatio: `${SIZE.width} / ${SIZE.height}` }}
    >
      <Sticker {...PLANE} />
      <div className="booth-liberty absolute inset-0">
        {LIBERTY.map((layer) => (
          <Sticker key={layer.name} {...layer} />
        ))}
      </div>
      {FRONT.map((layer) => (
        <Sticker key={layer.name} {...layer} />
      ))}
    </div>
  );
}
