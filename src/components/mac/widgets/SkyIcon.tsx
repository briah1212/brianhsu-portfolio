import type { Sky } from "@/lib/widgets";

const CLOUD = "M7 15a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 6.6 4.2 4.2 0 0 1 17 15z";
const MOON = "M17 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 7.5 10z";
const RAYS =
  "M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8";

const SUN = "#ffd35c";
const RAIN = "#8cc8ff";

function Shape({ sky, isDay }: { sky: Sky; isDay: boolean }) {
  switch (sky) {
    case "clear":
      return isDay ? (
        <>
          <circle cx="12" cy="12" r="4.5" fill={SUN} />
          <path d={RAYS} stroke={SUN} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <path d={MOON} fill="#fff" />
      );
    case "partly-cloudy":
      return (
        <>
          <circle cx="17" cy="7" r="4.5" fill={isDay ? SUN : "#cbd5e1"} />
          <path d={CLOUD} transform="translate(-1 4)" fill="#fff" />
        </>
      );
    case "cloudy":
      return <path d={CLOUD} transform="translate(0 2)" fill="#fff" />;
    case "fog":
      return (
        <path
          d="M4 7h12M8 12h12M4 17h12"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      );
    case "rain":
      return (
        <>
          <path d={CLOUD} fill="#fff" />
          <path
            d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3"
            stroke={RAIN}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
    case "snow":
      return (
        <>
          <path d={CLOUD} fill="#fff" />
          <path
            d="M7.5 19.5h.01M12 19.5h.01M16.5 19.5h.01"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      );
    case "storm":
      return (
        <>
          <path d={CLOUD} fill="#fff" />
          <path d="M13 13l-4 5h3l-1 5 5-6h-3l1.5-4z" fill={SUN} />
        </>
      );
  }
}

export function SkyIcon(props: { sky: Sky; isDay: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="mt-[3px] block"
    >
      <Shape {...props} />
    </svg>
  );
}
