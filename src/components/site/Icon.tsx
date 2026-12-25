/** 24x24 stroke icons drawn for the site. One path each. */
const ICON_PATHS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  bolt: "M13 2L5 13h6l-1 9 8-12h-6z",
  cam: "M3 7h12v10H3zM15 11l6-4v10l-6-4",
  cap: "M2 9l10-5 10 5-10 5zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5M22 9v6",
  chip: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  copy: "M8 8h12v12H8zM4 16V4h12",
  db: "M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  expand: "M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7",
  eye: "M2 12c4-7 16-7 20 0c-4 7-16 7-20 0M12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6",
  file: "M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  keys: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M18 10h.01M7 14h10",
  laptop: "M5 4h14v11H5zM2 19h20M2 19l3-4M22 19l-3-4",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  minus: "M5 12h14",
  pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12a2 2 0 1 0 0-4a2 2 0 0 0 0 4",
  plus: "M12 5v14M5 12h14",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L21 21",
  server: "M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01M11 7h5M11 17h5",
  tap: "M9 11V5a2 2 0 0 1 4 0v5l5 1.5c1 .3 1.5 1 1.3 2L18 20h-8l-4-6c1-1.2 2-1 3 0z",
  train: "M6 3h12v13H6zM6 10h12M9 13.5h.01M15 13.5h.01M8 16l-2 5M16 16l2 5",
  user: "M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8M4 21c0-4 3.5-6 8-6s8 2 8 6",
  wave: "M2 12h3l3-8 4 16 3-11 2 3h5",
  wifi: "M3 9c5-5 13-5 18 0M6 13c3.5-3.5 8.5-3.5 12 0M9.5 16.5c1.5-1.5 3.5-1.5 5 0M12 20h.01",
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
