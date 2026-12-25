"use client";

import { useEffect, useState } from "react";
import { fitWidgets } from "@/components/mac/config/widgetLayout";
import type { WidgetData } from "@/lib/widgets";
import { CalendarWidget } from "./CalendarWidget";
import { PhotosWidget } from "./PhotosWidget";
import { MarketsWidget } from "./MarketsWidget";
import { WeatherWidget } from "./WeatherWidget";
import { WordWidget } from "./WordWidget";

const REFRESH_MS = 15 * 60 * 1000;
const NOTHING: WidgetData = { weather: null, markets: null };

const readFit = () =>
  fitWidgets({ width: window.innerWidth, height: window.innerHeight });

function useWidgetData(isShown: boolean): WidgetData {
  const [data, setData] = useState(NOTHING);

  useEffect(() => {
    if (!isShown) return;
    let isGone = false;
    const load = () =>
      fetch("/api/widgets")
        .then((response) => (response.ok ? response.json() : NOTHING))
        .catch(() => NOTHING)
        .then((next: WidgetData) => {
          if (!isGone) setData(next);
        });
    void load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      isGone = true;
      clearInterval(timer);
    };
  }, [isShown]);

  return data;
}

/** The column on the right of the desktop, behind the windows. */
export function Widgets() {
  const [{ rows, scale }, setFit] = useState(readFit);
  const { weather, markets } = useWidgetData(rows > 0);

  useEffect(() => {
    const onResize = () => setFit(readFit());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (rows === 0) return null;

  return (
    <aside
      aria-label="Widgets"
      className="absolute top-11 right-6 z-[1] grid w-82 origin-top-right auto-rows-[142px] grid-cols-2 gap-3"
      style={{ transform: `scale(${scale})` }}
    >
      {weather && <WeatherWidget weather={weather} />}
      <CalendarWidget />
      {rows > 1 && <PhotosWidget />}
      {rows > 2 && markets && <MarketsWidget markets={markets} />}
      {rows > 3 && <WordWidget />}
    </aside>
  );
}
