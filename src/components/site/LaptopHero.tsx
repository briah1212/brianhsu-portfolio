/** The mat under the laptop, in the laptop picture's own coordinates. */
const MAT =
  "M151 916Q95 861 208 838L927 691Q1040 668 1104 699L1511 891Q1575 921 1453 969L682 1274Q560 1322 504 1267Z";

/** The laptop on Home, on its dotted yellow mat. It is the way into the Mac. */
export function LaptopHero() {
  // The Mac has its own root layout, so this is a full page load, not a Link.
  return (
    <a
      href="/mac"
      aria-label="Click the laptop to step inside"
      className="relative -ml-[4%] aspect-[1500/1314] w-[108%] block"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1500 1314"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <pattern
            id="mat-dots"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="6" cy="6" r="3.4" className="fill-navy" />
          </pattern>
        </defs>
        <path d={MAT} className="fill-sun" />
        <path d={MAT} fill="url(#mat-dots)" />
      </svg>
      <div className="absolute left-0 top-0 aspect-[1500/1204] w-full animate-bob">
        <img
          src="/site/laptop.webp"
          alt=""
          width={1500}
          height={1204}
          fetchPriority="high"
          className="absolute inset-0 size-full"
        />
      </div>
    </a>
  );
}
