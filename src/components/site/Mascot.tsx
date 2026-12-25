import Image from "next/image";

interface MascotProps {
  /** Width on the page, in px. */
  size: number;
  preload?: boolean;
  className?: string;
}

/** The hooded mascot, floating. Decoration only. */
export function Mascot({ size, preload, className = "" }: MascotProps) {
  return (
    <Image
      src="/site/mascot.webp"
      alt=""
      width={600}
      height={596}
      sizes={`${size}px`}
      preload={preload}
      style={{ width: size }}
      className={`h-auto max-w-full animate-bob ${className}`}
    />
  );
}
