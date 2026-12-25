import { describe, expect, it } from "vitest";
import { parseCloses, parseWeather, skyFromCode, toMarkets } from "./widgets";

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

describe("markets", () => {
  const csv = (rows: string) => `observation_date,X\n${rows}\n`;
  const upTo23 = csv("2026-12-22,100\n2026-12-23,101");
  const upTo24 = csv("2026-12-22,200\n2026-12-23,202\n2026-12-24,199");

  it("skips days without a close", () => {
    expect(parseCloses(csv("2026-12-24,50.5\n2026-12-25,"))).toEqual([
      { date: "2026-12-24", close: 50.5 },
    ]);
  });

  it("shows the last day every index has", () => {
    const markets = toMarkets([upTo24, upTo23, upTo24], NOW);
    expect(markets?.date).toBe("2026-12-23");
    expect(
      markets?.quotes.map(({ close, previousClose }) => [close, previousClose]),
    ).toEqual([
      [202, 200],
      [101, 100],
      [202, 200],
    ]);
  });

  it("gives nothing when an index is missing, broken or old", () => {
    expect(toMarkets([upTo24, upTo24], NOW)).toBeNull();
    expect(toMarkets([upTo24, upTo24, "<html>"], NOW)).toBeNull();
    expect(
      toMarkets([upTo24, upTo24, upTo24], NOW + 10 * 24 * 60 * 60 * 1000),
    ).toBeNull();
  });
});
