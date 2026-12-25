import { useNow } from "@/components/mac/widgets/useNow";
import {
  formatClockTime,
  formatFullDate,
  formatStatusBarTime,
  getLocalTimeZone,
  getLocalTimeZoneLabel,
} from "./clockUtils";
import { StatusBarControl } from "./StatusBarControl";
import { SunArc } from "./SunArc";

interface MenuBarClockProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

/** On its own, so its tick renders the clock and not the whole menu bar. */
export function MenuBarClock(props: MenuBarClockProps) {
  const now = useNow(1000);

  return (
    <StatusBarControl
      {...props}
      ariaLabel="Date and time"
      className="menu-bar-status-clock tabular-nums"
      dropdownClassName="menu-dropdown-clock"
      dropdownChildren={
        <div className="clock-panel">
          <SunArc hour={now.getHours()} minute={now.getMinutes()} />
          <p className="clock-panel-date">{formatFullDate(now)}</p>
          <p className="clock-panel-time">{formatClockTime(now)}</p>
          <p className="clock-panel-timezone">
            {getLocalTimeZoneLabel(now)} · {getLocalTimeZone()}
          </p>
        </div>
      }
    >
      <time data-live suppressHydrationWarning>{formatStatusBarTime(now)}</time>
    </StatusBarControl>
  );
}
