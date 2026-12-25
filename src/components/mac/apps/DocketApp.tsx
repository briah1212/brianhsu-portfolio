"use client";

import { useEffect, useRef, useState } from "react";
import { watchClipboard } from "@/components/mac/clipboard/pasteTarget";
import { useWindowStore } from "@/store/windowStore";
import type { WindowState } from "@/types";

/**
 * The real app, built with sample tasks that only live in the page. It has a
 * page of its own (public/mac/docket), so its styles can't leak into the Mac.
 */
export function DocketApp({ window: { id } }: { window: WindowState }) {
  const [page, setPage] = useState<Document | null>(null);
  const stopWatching = useRef<() => void>(undefined);

  useEffect(() => () => stopWatching.current?.(), []);

  return (
    <div className="relative size-full bg-white">
      <iframe
        title="Docket"
        src="/mac/docket/index.html"
        onLoad={({ currentTarget }) => {
          const document = currentTarget.contentDocument;
          if (!document) return;
          setPage(document);
          const focus = () => useWindowStore.getState().focusWindow(id);
          const stopClipboard = watchClipboard(document);
          document.addEventListener("pointerdown", focus);
          stopWatching.current = () => {
            stopClipboard();
            document.removeEventListener("pointerdown", focus);
          };
        }}
        className="absolute inset-0 size-full"
      />
      {!page && (
        <p className="absolute inset-0 flex items-center justify-center text-[13px] text-[#6b6b70]">
          Opening Docket
        </p>
      )}
    </div>
  );
}
