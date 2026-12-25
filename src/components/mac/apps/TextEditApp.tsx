"use client";

import { useEffect, useRef } from "react";
import { setPasteTarget } from "@/components/mac/clipboard/pasteTarget";
import { useClipboardStore } from "@/store/clipboardStore";
import { useWindowStore } from "@/store/windowStore";
import type { WindowState } from "@/types";

const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.platform)
  ? "⌘⇧V"
  : "Ctrl+Shift+V";

/** An empty page, there to paste into. */
export function TextEditApp({ window: { id } }: { window: WindowState }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const isActive = useWindowStore((s) => s.activeWindowId === id);

  useEffect(() => {
    if (!isActive || !ref.current) return;
    setPasteTarget(ref.current);
    // A window that was minimized can only take the keyboard once it shows.
    const frame = requestAnimationFrame(() => {
      // The picker has the keyboard while it is up.
      if (useClipboardStore.getState().isOpen) return;
      ref.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [isActive]);

  return (
    <textarea
      ref={ref}
      aria-label="Untitled document"
      spellCheck={false}
      placeholder={`Copy anything on this Mac, then press ${SHORTCUT} and pick a number to paste it here.`}
      className="block size-full resize-none bg-transparent px-[18px] py-4 text-sm/[21px] outline-none"
    />
  );
}
