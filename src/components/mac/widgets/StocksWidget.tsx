import { useState } from "react";
import type { Markets, Quote } from "@/lib/widgets";

const WIDTH = 64;
const TOP = 2;
const BOTTOM = 22;

function sparkLine(values: readonly number[]): string {
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((value, index) => {
    const x = (index * WIDTH) / (values.length - 1);
    const y = BOTTOM - ((value - low) / range) * (BOTTOM - TOP);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join(" L")}`;
}

const formatPrice = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatChange = (value: number) =>
  `${value < 0 ? "-" : "+"}${formatPrice(Math.abs(value))}`;

function QuoteRow({ quote, inPoints }: { quote: Quote; inPoints: boolean }) {
  const { name, label, close, previousClose, history } = quote;
  const change = close - previousClose;
  const color = change < 0 ? "text-(--down)" : "text-(--up)";

  return (
    <span className="flex h-9 items-center gap-2.5">
      <span className="min-w-0 flex-1">
        <span className="block text-[13px]/4 font-semibold">{name}</span>
        <span className="block text-[11px]/[14px] text-(--menu-bar-fg-muted)">
          {label}
        </span>
      </span>
      <svg
        width={WIDTH}
        height="24"
        viewBox={`0 0 ${WIDTH} 24`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        aria-hidden
        className={color}
      >
        <path d={sparkLine(history)} />
      </svg>
      <span className="w-[74px] text-right tabular-nums">
        <span className="block text-[13px]/4 font-semibold">
          {formatPrice(close)}
        </span>
        <span className={`block text-[11px]/[14px] font-semibold ${color}`}>
          {inPoints
            ? formatChange(change)
            : `${formatChange((change / previousClose) * 100)}%`}
        </span>
      </span>
    </span>
  );
}

/** The last close. Click to switch between percent and points. */
export function StocksWidget({ markets }: { markets: Markets }) {
  const [inPoints, setInPoints] = useState(false);
  const date = new Date(markets.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <button
      type="button"
      onClick={() => setInPoints((current) => !current)}
      className="widget widget-glass col-span-2 px-3.5 pt-2 pb-[7px] text-left"
    >
      {markets.quotes.map((quote) => (
        <QuoteRow key={quote.name} quote={quote} inPoints={inPoints} />
      ))}
      <span className="block text-[10px]/[14px] text-(--menu-bar-fg-muted)">
        At close, {date}
      </span>
      <span className="sr-only">Switch between percent and points</span>
    </button>
  );
}
