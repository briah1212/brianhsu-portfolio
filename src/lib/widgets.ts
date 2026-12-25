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

export interface Quote {
  name: string;
  label: string;
  unit: "dollars" | "percent";
  close: number;
  previousClose: number;
  /** The last closes, oldest first. */
  history: number[];
}

export interface Markets {
  /** The day of the close, YYYY-MM-DD. */
  date: string;
  quotes: Quote[];
}

export interface WidgetData {
  weather: Weather | null;
  markets: Markets | null;
}

const TIMEOUT_MS = 6000;
const DAY_MS = 24 * 60 * 60 * 1000;
const OLDEST_WEATHER_MS = 2 * 60 * 60 * 1000;
/** They come a day or two late, and a holiday weekend adds to that. */
const OLDEST_CLOSE_MS = 8 * DAY_MS;
const HISTORY_DAYS = 45;
const HISTORY_LENGTH = 22;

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

/**
 * Daily figures from FRED, the St. Louis Fed's data service. Its API needs a
 * free key in FRED_API_KEY, and asks for the notice in AboutModal. All three
 * are public domain. Stock indexes are not: their owners have to agree first.
 */
const SERIES = [
  {
    series: "DCOILWTICO",
    name: "Crude oil",
    label: "WTI, per barrel",
    unit: "dollars",
  },
  {
    series: "DHHNGSP",
    name: "Natural gas",
    label: "Henry Hub, per MMBtu",
    unit: "dollars",
  },
  {
    series: "DGS10",
    name: "10-year Treasury",
    label: "US government bond yield",
    unit: "percent",
  },
] as const;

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

/** One FRED series: a date and a close for each day, "." on holidays. */
export function parseCloses(data: unknown): { date: string; close: number }[] {
  const { observations } = (data ?? {}) as {
    observations?: { date?: unknown; value?: unknown }[];
  };
  if (!Array.isArray(observations)) return [];
  return observations.flatMap(({ date, value }) => {
    const close = Number(value);
    return typeof date === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(date) &&
      close > 0
      ? [{ date, close }]
      : [];
  });
}

export function toMarkets(
  answers: readonly unknown[],
  now: number,
): Markets | null {
  const series = answers.map(parseCloses);
  if (series.length !== SERIES.length) return null;
  // One can be a day ahead of the others. Show the last day all have.
  const date = series
    .map((closes) => closes.at(-1)?.date ?? "")
    .reduce((a, b) => (a < b ? a : b));
  if (!date || now - Date.parse(date) > OLDEST_CLOSE_MS) return null;

  const quotes = series.flatMap((closes, index) => {
    const history = closes
      .filter((close) => close.date <= date)
      .slice(-HISTORY_LENGTH)
      .map(({ close }) => close);
    if (history.length < 2) return [];
    const { name, label, unit } = SERIES[index];
    return [
      {
        name,
        label,
        unit,
        close: history[history.length - 1],
        previousClose: history[history.length - 2],
        history,
      },
    ];
  });
  return quotes.length === SERIES.length ? { date, quotes } : null;
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Only the host: the rest can hold a key, and this ends up in the logs.
  if (!response.ok) {
    throw new Error(`${response.status} from ${new URL(url).host}`);
  }
  return response.json();
}

async function loadMarkets(now: number): Promise<Markets | null> {
  const key = process.env.FRED_API_KEY;
  if (!key) return null;
  const start = new Date(now - HISTORY_DAYS * DAY_MS)
    .toISOString()
    .slice(0, 10);
  const answers = await Promise.all(
    SERIES.map(({ series }) =>
      getJson(
        "https://api.stlouisfed.org/fred/series/observations?" +
          new URLSearchParams({
            series_id: series,
            observation_start: start,
            file_type: "json",
            api_key: key,
          }),
      ),
    ),
  );
  return toMarkets(answers, now);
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
  const [weather, markets] = await Promise.all([
    orNull(getJson(WEATHER_URL).then((data) => parseWeather(data, now))),
    orNull(loadMarkets(now)),
  ]);
  return { weather, markets };
}
