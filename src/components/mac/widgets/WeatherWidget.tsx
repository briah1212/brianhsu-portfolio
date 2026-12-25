import { useState } from "react";
import type { Sky, Weather } from "@/lib/widgets";
import { SkyIcon } from "./SkyIcon";

const SKY_NAMES: Record<Sky, string> = {
  clear: "Clear",
  "partly-cloudy": "Partly Cloudy",
  cloudy: "Cloudy",
  fog: "Fog",
  rain: "Rain",
  snow: "Snow",
  storm: "Storms",
};

/** New York, now. Click to switch between Fahrenheit and Celsius. */
export function WeatherWidget({ weather }: { weather: Weather }) {
  const [isCelsius, setIsCelsius] = useState(false);
  const degrees = (fahrenheit: number) =>
    Math.round(isCelsius ? ((fahrenheit - 32) * 5) / 9 : fahrenheit);
  const sky = SKY_NAMES[weather.sky];

  return (
    <button
      type="button"
      onClick={() => setIsCelsius((current) => !current)}
      aria-label={`Weather in New York: ${degrees(weather.now)} degrees, ${sky}. Switch units`}
      data-part="weather"
      data-live
      className="widget bg-[linear-gradient(170deg,#22304c_0%,#4a5c7c_100%)] px-3.5 py-[13px] text-left text-white"
    >
      <span className="block text-[13px]/[17px] font-semibold">New York</span>
      <span className="block text-[40px]/[46px] font-light tracking-[-0.03em]">
        {degrees(weather.now)}°
      </span>
      <SkyIcon sky={weather.sky} isDay={weather.isDay} />
      <span className="mt-0.5 flex justify-between text-xs/4 font-medium whitespace-nowrap">
        <span>{sky}</span>
        <span>
          H:{degrees(weather.high)}° L:{degrees(weather.low)}°
        </span>
      </span>
    </button>
  );
}
