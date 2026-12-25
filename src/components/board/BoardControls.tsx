import type { Ref } from "react";
import { Icon, type IconName } from "@/components/site/Icon";
import type { BoardSection } from "./BoardViewer";
import type { Rect } from "./layout";

const PANEL = "pointer-events-auto border-2 border-navy bg-white shadow-pill";
const CONTROL =
  "flex h-[46px] min-w-[46px] items-center justify-center rounded-full transition-colors hover:bg-mist";

interface BoardControlsProps {
  name: string;
  sections: readonly BoardSection[];
  section: number | null;
  scale: number;
  map: { bounds: Rect; scale: number; width: number };
  mapRef: Ref<HTMLDivElement>;
  lensRef: Ref<HTMLDivElement>;
  closeRef: Ref<HTMLButtonElement>;
  onClose: () => void;
  onGoTo: (section: number | null) => void;
  onStep: (by: 1 | -1) => void;
  onZoom: (direction: 1 | -1) => void;
}

/** Everything on top of an open board. */
export function BoardControls({
  name,
  sections,
  section,
  scale,
  map,
  mapRef,
  lensRef,
  closeRef,
  onClose,
  onGoTo,
  onStep,
  onZoom,
}: BoardControlsProps) {
  return (
    <div
      data-board-controls
      className="board-controls pointer-events-none absolute inset-0"
    >
      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
        <div
          className={`${PANEL} flex min-w-0 items-center gap-2 rounded-full py-[3px] pl-1 pr-5`}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className={`${CONTROL} gap-2 pl-3 pr-3.5 text-[15px] font-semibold`}
          >
            <Icon name="back" size={18} />
            Close
          </button>
          <span className="truncate font-display text-[18px] font-bold">
            {name}
          </span>
        </div>
        <div
          className={`${PANEL} rounded-full px-5 py-3.5 text-[14px] font-medium text-ink max-[900px]:hidden`}
        >
          Drag or scroll to move. Pinch, or Ctrl/Cmd and scroll, to zoom.
        </div>
      </div>

      <nav
        aria-label="On this board"
        className={`${PANEL} absolute left-4 top-[88px] flex w-56 flex-col gap-0.5 rounded-[20px] px-2 py-3 max-[900px]:hidden`}
      >
        <div className="px-3 pb-1.5 pt-0.5 text-[13px] font-semibold text-label">
          On this board
        </div>
        {sections.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-pressed={section === index}
            onClick={() => onGoTo(index)}
            className={`flex min-h-11 gap-2.5 rounded-xl px-3 py-2 text-left text-[15px] font-semibold leading-[1.3] transition-colors hover:bg-mist ${
              section === index ? "bg-sky" : "bg-white"
            }`}
          >
            <span className="w-[1.1em] flex-none text-label">{index + 1}</span>
            {title}
          </button>
        ))}
      </nav>

      <div
        ref={mapRef}
        aria-hidden="true"
        className={`${PANEL} absolute bottom-5 left-4 cursor-pointer rounded-2xl p-2.5 max-[900px]:hidden [@media(max-height:640px)]:hidden`}
      >
        <div
          className="relative overflow-hidden"
          style={{ width: map.width, height: map.bounds.height * map.scale }}
        >
          {sections.map(({ title, x, y, width, height }) => (
            <div
              key={title}
              className="absolute rounded-[3px] bg-lake"
              style={{
                left: (x - map.bounds.x) * map.scale,
                top: (y - map.bounds.y) * map.scale,
                width: width * map.scale,
                height: height * map.scale,
              }}
            />
          ))}
          <div
            ref={lensRef}
            data-board-lens
            className="absolute left-0 top-0 size-5 rounded border-2 border-navy bg-sun/35"
          />
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-5 flex justify-center">
        <div
          role="toolbar"
          aria-label="Board controls"
          className={`${PANEL} flex max-w-full items-center rounded-full p-[3px]`}
        >
          <Control
            icon="back"
            label="Previous section"
            onClick={() => onStep(-1)}
          />
          <span
            aria-live="polite"
            className="min-w-[92px] whitespace-nowrap pl-1 pr-2.5 text-center text-[15px] font-semibold max-[480px]:min-w-[84px] max-[340px]:px-0"
          >
            {section === null
              ? "Overview"
              : `${section + 1} of ${sections.length}`}
          </span>
          <Control
            icon="arrow"
            label="Next section"
            onClick={() => onStep(1)}
            className="bg-sun"
          />
          <span
            aria-hidden="true"
            className="mx-1.5 h-[26px] w-0.5 bg-sky max-[480px]:mx-0.5 max-[380px]:hidden"
          />
          <Control icon="minus" label="Zoom out" onClick={() => onZoom(-1)} />
          <span className="w-[42px] text-center text-[15px] font-semibold max-[380px]:hidden">
            {Math.round(scale * 100)}%
          </span>
          <Control icon="plus" label="Zoom in" onClick={() => onZoom(1)} />
          <Control
            icon="fit"
            label="Show the whole board"
            onClick={() => onGoTo(null)}
          />
        </div>
      </div>
    </div>
  );
}

function Control({
  icon,
  label,
  onClick,
  className = "",
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`${CONTROL} max-[480px]:min-w-11 max-[340px]:min-w-10 ${className}`}
    >
      <Icon name={icon} />
    </button>
  );
}
