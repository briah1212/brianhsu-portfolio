"use client";

import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, X } from "lucide-react";
import { useClipboardStore } from "@/store/clipboardStore";
import { focusPasteTarget, paste, watchClipboard } from "./pasteTarget";

const isColor = (text: string) => /^#[0-9a-f]{6}$/i.test(text);

/** How many clips have a number key. */
const NUMBERED = 9;

function Picker() {
  const clips = useClipboardStore((s) => s.clips);
  const close = useClipboardStore((s) => s.close);
  const [selected, setSelected] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const pick = (text: string) => {
    close();
    paste(text);
  };
  const cancel = () => {
    close();
    focusPasteTarget();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Enter on the close button closes.
    const isOnButton = event.target !== event.currentTarget;
    const { key, metaKey, ctrlKey } = event;
    const numbered =
      /^[1-9]$/.test(key) && !metaKey && !ctrlKey
        ? clips[Number(key) - 1]
        : undefined;
    if (key === "Escape") cancel();
    else if (key === "ArrowDown")
      setSelected(Math.min(clips.length - 1, selected + 1));
    else if (key === "ArrowUp") setSelected(Math.max(0, selected - 1));
    else if (key === "Enter" && !isOnButton) pick(clips[selected]);
    else if (numbered) pick(numbered);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      <div
        className="absolute inset-0 z-[9998]"
        onPointerDown={(event) => {
          event.preventDefault();
          cancel();
        }}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-label="Clipboard History"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="clipboard-picker absolute top-[max(36px,calc(50%-200px))] left-[max(0px,calc(50%-210px))] z-[9999] flex h-90 w-[min(420px,100%)] flex-col overflow-hidden rounded-[14px] text-[13px]/[18px] outline-none"
      >
        <div className="flex flex-none items-center justify-between border-b border-foreground/8 px-4 py-[11px]">
          <h2 className="text-[15px]/[22px] font-semibold">
            Clipboard History
          </h2>
          <button
            type="button"
            onClick={cancel}
            aria-label="Close"
            className="flex size-[22px] items-center justify-center rounded-full bg-foreground/6 text-foreground/60 hover:bg-foreground/11"
          >
            <X size={11} strokeWidth={3} aria-hidden />
          </button>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2">
          {clips.map((text, index) => {
            const isSelected = index === selected;
            return (
              // The same text can be in the history more than once.
              <li key={clips.length - index}>
                <button
                  ref={isSelected ? selectedRef : undefined}
                  type="button"
                  tabIndex={-1}
                  onClick={() => pick(text)}
                  data-selected={isSelected}
                  className="clipboard-row flex h-8.5 w-full items-center gap-2 rounded-lg px-2.5 text-left"
                >
                  <span
                    className={`clipboard-key flex h-4 min-w-[22px] flex-none items-center justify-center rounded text-[11px] font-semibold ${
                      index < NUMBERED ? "" : "invisible"
                    }`}
                  >
                    {index + 1}
                  </span>
                  {isColor(text) && (
                    <span
                      className="size-4 flex-none rounded border-[0.5px] border-[rgba(128,128,128,0.4)]"
                      style={{ background: text }}
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate">{text}</span>
                  {isSelected && (
                    <span className="flex flex-none items-center gap-2 text-[11px] text-(--picker-accent)">
                      Paste
                      <span className="clipboard-key flex h-4 w-[22px] items-center justify-center rounded">
                        <CornerDownLeft
                          size={11}
                          strokeWidth={2.4}
                          aria-hidden
                        />
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="flex h-[29px] flex-none items-center gap-4 border-t border-foreground/8 px-3.5 text-[11px]/4 text-foreground/60">
          <span>↑↓ Navigate</span>
          <span>⏎ Paste</span>
          <span>esc Close</span>
        </p>
      </div>
    </>
  );
}

/** The Clipboard Manager. Copying anywhere on this Mac adds to it. */
export function ClipboardPicker() {
  const isOpen = useClipboardStore((s) => s.isOpen);
  useEffect(() => watchClipboard(document), []);
  return isOpen ? <Picker /> : null;
}
