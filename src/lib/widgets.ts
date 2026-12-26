// Live numbers for the Mac's widgets. A source that fails, answers oddly or is
// out of date gives null, and that widget hides: never old or made-up numbers.

export type Sky =
  "clear" | "partly-cloudy" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface Weather {
  sky: Sky;
  isDay: boolean;
  /** Fahrenheit. */
  now: number;
  high: number;
  low: number;
}

export interface WidgetData {
  weather: Weather | null;
}

const TIMEOUT_MS = 6000;
const OLDEST_WEATHER_MS = 2 * 60 * 60 * 1000;

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?" +
  new URLSearchParams({
    latitude: "40.71",
    longitude: "-74.01",
    current: "temperature_2m,weather_code,is_day",
    daily: "temperature_2m_max,temperature_2m_min",
    temperature_unit: "fahrenheit",
    timeformat: "unixtime",
    timezone: "America/New_York",
    forecast_days: "1",
  });

/** The WMO codes Open-Meteo uses. */
export function skyFromCode(code: number): Sky {
  if (code <= 1) return "clear";
  if (code === 2) return "partly-cloudy";
  if (code === 3) return "cloudy";
  if (code <= 48) return "fog";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rain";
  if (code <= 77 || code === 85 || code === 86) return "snow";
  return "storm";
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function parseWeather(data: unknown, now: number): Weather | null {
  const { current, daily } = (data ?? {}) as {
    current?: Record<string, unknown>;
    daily?: Record<string, unknown[]>;
  };
  const time = current?.time;
  const code = current?.weather_code;
  const temperature = current?.temperature_2m;
  const high = daily?.temperature_2m_max?.[0];
  const low = daily?.temperature_2m_min?.[0];
  if (
    !isNumber(time) ||
    !isNumber(code) ||
    !isNumber(temperature) ||
    !isNumber(high) ||
    !isNumber(low) ||
    now - time * 1000 > OLDEST_WEATHER_MS
  ) {
    return null;
  }
  return {
    sky: skyFromCode(code),
    isDay: current?.is_day === 1,
    now: temperature,
    high,
    low,
  };
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`${response.status} from ${new URL(url).host}`);
  }
  return response.json();
}

async function orNull<T>(load: Promise<T | null>): Promise<T | null> {
  try {
    return await load;
  } catch (error) {
    console.error("Widget source failed:", error);
    return null;
  }
}

export async function loadWidgets(now = Date.now()): Promise<WidgetData> {
  return {
    weather: await orNull(
      getJson(WEATHER_URL).then((data) => parseWeather(data, now)),
    ),
  };
}
