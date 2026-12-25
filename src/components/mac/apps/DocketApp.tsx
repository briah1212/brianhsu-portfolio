"use client";

import { useState } from "react";
import { watchClipboard } from "@/components/mac/clipboard/pasteTarget";

const POINTER_EVENTS = ["pointerdown", "pointermove"] as const;

/**
 * Passes on what happens inside the frame, so a click still brings its window
 * forward and closes menus, and the Mac's shortcuts still work.
 */
function relayEvents(frame: HTMLIFrameElement, page: Document): void {
  for (const type of POINTER_EVENTS) {
    page.addEventListener(type, (event) => {
      const { left, top } = frame.getBoundingClientRect();
      frame.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          clientX: left + event.clientX,
          clientY: top + event.clientY,
        }),
      );
    });
  }
  page.addEventListener("keydown", (event) => {
    if (!event.metaKey && !event.ctrlKey && event.key !== "Escape") return;
    if (event.defaultPrevented) return;
    const isUnused = frame.dispatchEvent(new KeyboardEvent("keydown", event));
    if (!isUnused) event.preventDefault();
  });
}

/**
 * The real app, built with sample tasks that only live in the page. It has a
 * page of its own (public/mac/docket), so its styles can't leak into the Mac.
 */
export function DocketApp() {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="relative size-full bg-white">
      <iframe
        title="Docket"
        src="/mac/docket/index.html"
        onLoad={({ currentTarget }) => {
          const page = currentTarget.contentDocument;
          if (!page) return;
          // These end with the page, so nothing has to undo them.
          watchClipboard(
            page,
            page.getElementById("docket")?.shadowRoot ?? undefined,
          );
          relayEvents(currentTarget, page);
          setIsLoaded(true);
        }}
        className="absolute inset-0 size-full"
      />
      {!isLoaded && (
        <p className="absolute inset-0 flex items-center justify-center text-[13px] text-[#6b6b70]">
          Opening Docket
        </p>
      )}
    </div>
  );
}
