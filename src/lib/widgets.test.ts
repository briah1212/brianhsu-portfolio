import { afterEach, describe, expect, it, vi } from "vitest";
import { loadWidgets, parseWeather, skyFromCode } from "./widgets";

const NOW = Date.parse("2026-12-24T23:00:00Z");

describe("weather", () => {
  const answer = {
    current: {
      time: NOW / 1000 - 600,
      temperature_2m: 58.8,
      weather_code: 51,
      is_day: 0,
    },
    daily: { temperature_2m_max: [62.6], temperature_2m_min: [58.5] },
  };

  it("reads a good answer", () => {
    expect(parseWeather(answer, NOW)).toEqual({
      sky: "rain",
      isDay: false,
      now: 58.8,
      high: 62.6,
      low: 58.5,
    });
  });

  it("gives nothing when the answer is old, broken or empty", () => {
    expect(parseWeather(answer, NOW + 3 * 60 * 60 * 1000)).toBeNull();
    expect(parseWeather({ ...answer, daily: {} }, NOW)).toBeNull();
    expect(parseWeather({ error: true }, NOW)).toBeNull();
    expect(parseWeather(null, NOW)).toBeNull();
  });

  it("names every kind of sky", () => {
    expect([0, 2, 3, 45, 61, 73, 81, 86, 95].map(skyFromCode)).toEqual([
      "clear",
      "partly-cloudy",
      "cloudy",
      "fog",
      "rain",
      "snow",
      "rain",
      "snow",
      "storm",
    ]);
  });
});

describe("loadWidgets", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("gives nothing for a source that fails, and says so in the logs", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await loadWidgets(NOW)).toEqual({ weather: null });
    expect(log).toHaveBeenCalled();
  });
});
