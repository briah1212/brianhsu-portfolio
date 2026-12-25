import { useNow } from "./useNow";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function CalendarWidget() {
  const now = useNow();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const dayCount = new Date(year, month + 1, 0).getDate();

  // Some months touch six weeks. Then the lines sit a little closer.
  const isLong = firstWeekday + dayCount > 35;

  return (
    <div
      role="img"
      aria-label={now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })}
      data-part="calendar"
      data-live
      className="widget widget-glass col-start-2 px-[13px] py-[11px]"
    >
      <p className="text-[11px]/[14px] font-bold tracking-[0.02em] text-(--down) uppercase">
        {now.toLocaleDateString("en-US", { month: "long" })}
      </p>
      <div
        className={`mt-1 grid grid-cols-7 justify-items-center text-center text-[10px] font-medium tabular-nums ${
          isLong ? "leading-[14px]" : "leading-4"
        }`}
      >
        {WEEKDAYS.map((name, index) => (
          <span key={index} className="text-(--menu-bar-fg-muted)">
            {name}
          </span>
        ))}
        {Array.from({ length: dayCount }, (_, index) => index + 1).map(
          (day) => (
            <span
              key={day}
              style={day === 1 ? { gridColumnStart: firstWeekday + 1 } : {}}
              className={`w-[17px] rounded-lg ${
                day === today ? "bg-[#d92d20] font-bold text-white" : ""
              }`}
            >
              {day}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
