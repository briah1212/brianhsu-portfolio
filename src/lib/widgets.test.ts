import { afterEach, describe, expect, it, vi } from "vitest";
import {
  loadWidgets,
  parseCloses,
  parseWeather,
  skyFromCode,
  toMarkets,
} from "./widgets";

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
  const answer = (closes: Record<string, string>) => ({
    observations: Object.entries(closes).map(([date, value]) => ({
      date,
      value,
    })),
  });
  const upTo23 = answer({ "2026-12-22": "100", "2026-12-23": "101" });
  const upTo24 = answer({
    "2026-12-22": "200",
    "2026-12-23": "202",
    "2026-12-24": "199",
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("skips days without a close", () => {
    expect(parseCloses(answer({ "2026-12-24": "50.5", "2026-12-25": "." }))).toEqual([
      { date: "2026-12-24", close: 50.5 },
    ]);
  });

  it("shows the last day every series has", () => {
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

  it("gives nothing when a series is missing, broken or old", () => {
    expect(toMarkets([upTo24, upTo24], NOW)).toBeNull();
    expect(toMarkets([upTo24, upTo24, { error_code: 400 }], NOW)).toBeNull();
    expect(
      toMarkets([upTo24, upTo24, upTo24], NOW + 10 * 24 * 60 * 60 * 1000),
    ).toBeNull();
  });

  it("asks for nothing without a key", async () => {
    vi.stubEnv("FRED_API_KEY", "");
    const urls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(url);
      return Response.json({});
    });
    expect((await loadWidgets(NOW)).markets).toBeNull();
    expect(urls.filter((url) => url.includes("stlouisfed"))).toEqual([]);
  });

  it("never logs the key", async () => {
    vi.stubEnv("FRED_API_KEY", "a-secret");
    vi.stubGlobal("fetch", async () => new Response("", { status: 403 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await loadWidgets(NOW)).markets).toBeNull();
    expect(log).toHaveBeenCalled();
    expect(log.mock.calls.flat().map(String).join()).not.toContain("a-secret");
  });
});
