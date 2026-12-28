import { RunnerArt } from "./art/RunnerArt";

/**
 * What is behind Home's words and laptop, and along the foot of them: the
 * skyline, the cab, the little guy, and the cord that turns the lights off.
 * `HomeLife` brings it to life. Only the cord does something, so the rest is
 * hidden from screen readers and the keyboard.
 */
export function Street() {
  return (
    <div data-home="stage" className="home-stage">
      <div className="home-night" />
      <div data-home="sky" aria-hidden="true" className="home-sky" />
      <canvas data-home="stars" aria-hidden="true" className="home-stars" />
      <svg aria-hidden="true" className="home-cord">
        <path data-home="cord" />
      </svg>
      <button
        type="button"
        data-home="knob"
        aria-label="Lights off"
        aria-pressed="false"
        className="home-knob"
      >
        <svg viewBox="-20 -24 40 48" aria-hidden="true">
          <path d="M0 -20V-8" />
          <path d="M-5 -10H5L10 8C10 15 -10 15 -10 8Z" className="fill-sun" />
        </svg>
      </button>
      <button
        type="button"
        data-home="cab"
        aria-hidden="true"
        tabIndex={-1}
        className="home-cab"
      >
        <img
          src="/site/contact/cab.webp"
          alt=""
          width={776}
          height={280}
          draggable={false}
        />
      </button>
      <button
        type="button"
        data-home="runner"
        aria-hidden="true"
        tabIndex={-1}
        className="home-runner"
      >
        <span>
          <RunnerArt />
        </span>
      </button>
    </div>
  );
}
