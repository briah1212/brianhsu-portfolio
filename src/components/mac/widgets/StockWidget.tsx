import { useEffect, useState } from "react";
import { useWindowStore } from "@/store/windowStore";

const STOCK = {
  symbol: "NASDAQ:GOOGL",
  name: "Google",
  label: "NASDAQ: GOOGL",
};
const SCRIPT = "https://widgets.tradingview-widget.com/w/en/tv-mini-chart.js";
/** The desktop slides into place first, so the chart can't make it stutter. */
const LOAD_AFTER_MS = 2000;

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "tv-mini-chart": {
        symbol: string;
        theme: "light" | "dark";
        transparent?: boolean;
        className?: string;
      };
    }
  }
}

let loading: Promise<void> | undefined;

/** Loads the chart's code once, and again only if that failed. */
function loadChart(): Promise<void> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      loading = undefined;
      reject(new Error("The stock chart did not load"));
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * One stock, drawn by TradingView's free widget. Prices can't be shown without
 * a license, and theirs comes with it as long as their logo and link stay
 * visible: https://www.tradingview.com/policies/
 */
export function StockWidget() {
  const theme = useWindowStore((state) => state.theme);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    let isGone = false;
    const show = (next: "ready" | "failed") => !isGone && setState(next);
    const timer = setTimeout(() => {
      loadChart().then(
        () => show("ready"),
        () => show("failed"),
      );
    }, LOAD_AFTER_MS);
    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  }, []);

  if (state === "failed") return null;

  return (
    <section
      aria-label={`${STOCK.name} stock`}
      data-part="stock"
      data-live
      className="widget widget-glass col-span-2"
    >
      {/* Until the chart is here, and on the laptop on Home. */}
      <div
        className={`absolute top-4 left-3.5 ${state === "ready" ? "invisible" : ""}`}
      >
        <span className="block text-[15px]/5 font-semibold">{STOCK.name}</span>
        <span className="block text-[11px]/[14px] text-(--menu-bar-fg-muted)">
          {STOCK.label}
        </span>
      </div>
      {state === "ready" && (
        <tv-mini-chart
          symbol={STOCK.symbol}
          theme={theme}
          transparent
          className="block size-full"
        />
      )}
    </section>
  );
}
