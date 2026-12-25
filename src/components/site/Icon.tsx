/** 24x24 stroke icons drawn for the site. One path each. */
export const ICON_PATHS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  close: "M6 6l12 12M18 6L6 18",
  file: "M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7",
  laptop: "M5 4h14v11H5zM2 19h20M2 19l3-4M22 19l-3-4",
} as const;

export type IconName = keyof typeof ICON_PATHS;

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, strokeWidth = 2.2 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
