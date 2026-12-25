// Three screens of the Nudge app, in the app's own colors.

const GREEN = "#009952";
const GRAY = "#7c858c";
const RED = "#d82233";

const SMALL = "text-[11.5px] leading-[1.35] text-[#9a9aa5]";
const PANEL = "bg-[#17171d]";

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full overflow-hidden rounded-[40px] border-[7px] border-navy bg-[#0b0b0f] text-[#f5f5f7]">
      {children}
    </div>
  );
}

/** A subway line's round sign. */
function Line({
  name,
  color,
  size,
}: {
  name: string;
  color: string;
  size: number;
}) {
  return (
    <span
      className="inline-flex flex-none items-center justify-center rounded-full font-extrabold text-white"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: Math.round(size * 0.58),
      }}
    >
      {name}
    </span>
  );
}

function Leg({
  from,
  to,
  line,
  color,
  detail,
}: {
  from: string;
  to: string;
  line: string;
  color: string;
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-[5px] border-l-[3px] border-[#2c2c35] pl-2.5 text-[14px]">
      <b>{from}</b>
      <span className={`${SMALL} flex items-center gap-1.5`}>
        <Line name={line} color={color} size={17} />
        {detail}
      </span>
      <b>Get off at {to}</b>
    </div>
  );
}

export function NudgeRoutes() {
  return (
    <Phone>
      <div className="flex flex-col gap-2.5 px-3.5 pt-[30px]">
        <div className="text-center text-[17px] font-bold">Routes</div>
        <div
          className={`${PANEL} flex flex-col gap-[9px] rounded-[14px] border border-[#f5f5f7] p-[13px]`}
        >
          <div className="flex items-center justify-between">
            <b className="text-[20px]">36 min</b>
            <span className="flex items-center gap-[5px] text-[#9a9aa5]">
              <Line name="4" color={GREEN} size={21} />›
              <Line name="L" color={GRAY} size={21} />
            </span>
          </div>
          <div className={SMALL}>1 transfer · 12 stops</div>
          <Leg
            from="Grand Army Plaza"
            to="14 St-Union Sq"
            line="4"
            color={GREEN}
            detail="toward Woodlawn · 9 stops"
          />
          <Leg
            from="14 St-Union Sq"
            to="Bedford Av"
            line="L"
            color={GRAY}
            detail="toward Canarsie · 3 stops"
          />
          <div className="mt-[3px] rounded-[14px] bg-[#f5f5f7] py-[13px] text-center text-[16px] font-bold text-[#0b0b0f]">
            Start ride
          </div>
          <div className="py-1 text-center text-[13px] font-semibold text-[#64a8ff]">
            Try it as a demo ride
          </div>
        </div>
        <div
          className={`${PANEL} flex items-center justify-between rounded-[14px] p-[13px]`}
        >
          <b className="text-[20px]">38 min</b>
          <span className="flex items-center gap-[5px] text-[#9a9aa5]">
            <Line name="3" color={RED} size={21} />
            <Line name="2" color={RED} size={21} />›
            <Line name="L" color={GRAY} size={21} />
          </span>
        </div>
      </div>
    </Phone>
  );
}

const STOPS = [
  "Nevins St",
  "Borough Hall",
  "Bowling Green",
  "Wall St",
  "Fulton St",
  "Brooklyn Bridge",
  "14 St-Union Sq",
];
const HERE = 1;

function Stop({ name, index }: { name: string; index: number }) {
  const passed = index < HERE;
  const here = index === HERE;
  const last = index === STOPS.length - 1;
  return (
    <div
      className={`flex h-[34px] items-center gap-2.5 ${passed ? "text-[#75757f]" : ""} ${
        last ? "text-[15px] font-extrabold" : "text-[13.5px]"
      }`}
    >
      <span className="relative flex w-5 items-center justify-center self-stretch">
        <span
          className={`absolute inset-y-0 w-1 bg-[#009952] ${passed ? "opacity-35" : ""}`}
        />
        <span
          className={`relative rounded-full border-[3px] ${last ? "size-4" : "size-3"} ${
            here
              ? "border-[#f5f5f7] bg-[#f5f5f7]"
              : "border-[#009952] bg-[#0b0b0f]"
          }`}
        />
      </span>
      <span className="grow truncate">{name}</span>
      {last && <span className="text-[10px] text-[#ffcc00]">GET OFF</span>}
      {here && <span className="text-[10px] text-[#9a9aa5]">you</span>}
    </div>
  );
}

export function NudgeRide() {
  return (
    <Phone>
      <div className="flex flex-col gap-2.5 px-3.5 pt-8">
        <div className="flex gap-0.5 whitespace-nowrap text-[11px] text-[#9a9aa5]">
          <span className="flex items-center gap-[5px] rounded-full bg-[#22222a] px-[9px] py-1 text-[#f5f5f7]">
            <Line name="4" color={GREEN} size={16} />
            14 St-Union Sq
          </span>
          <span className="flex items-center gap-[5px] p-1">
            <Line name="L" color={GRAY} size={16} />
            Bedford Av
          </span>
        </div>
        <div className={`${PANEL} rounded-[20px] p-[15px]`}>
          <div className={SMALL}>At Borough Hall</div>
          <div className="text-[44px] font-extrabold leading-[1.1] tracking-[-1.5px]">
            5 stops
          </div>
          <div className="text-[17px] font-bold">to 14 St-Union Sq</div>
          <div className={`${SMALL} pt-[5px]`}>Then transfer to the L</div>
        </div>
        <div>
          {STOPS.map((name, index) => (
            <Stop key={name} name={name} index={index} />
          ))}
        </div>
        <div
          className={`${SMALL} flex items-center gap-1.5 whitespace-nowrap border-t border-[#2c2c35] pt-[9px]`}
        >
          <span className="size-2 rounded-full bg-[#30d158]" />
          Sure of your position ·{" "}
          <span className="text-[#f5f5f7]">● Motion</span>
        </div>
      </div>
    </Phone>
  );
}

export function NudgeAlert() {
  return (
    <Phone>
      <div className="flex h-full flex-col gap-3 bg-[#ffcc00] px-[18px] pb-[22px] pt-[52px] text-[#1a1400]">
        <div className="text-[14px] font-bold">GET READY</div>
        <div className="text-[38px] font-extrabold leading-[1.08] tracking-[-1.5px]">
          Next stop: 14 St-Union Sq
        </div>
        <div className="text-[15px] font-semibold leading-[1.35]">
          Get ready to get off. Transfer to the L.
        </div>
        <div className="mt-auto rounded-[20px] border-[3px] border-[#1a1400] py-[15px] text-center text-[20px] font-bold">
          OK
        </div>
      </div>
    </Phone>
  );
}
