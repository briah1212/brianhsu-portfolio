"use client";

import { useRef } from "react";
import { ChevronLeft } from "lucide-react";
import { DESKTOP_ASSETS } from "@/components/mac/config/assets";
import {
  getFolderTitle,
  getMacProject,
  MAC_PROJECTS,
} from "@/components/mac/config/categories";
import { useWindowStore } from "@/store/windowStore";
import type { WindowState } from "@/types";
import { NOTES_FOLDER } from "./code/codeFiles";
import { useCodeStore } from "./code/codeStore";

interface FinderItem {
  name: string;
  icon: string;
  open: () => void;
}

/** The Projects folder and the folders in it. */
export function FinderApp({
  window: { id, route, root },
}: {
  window: WindowState;
}) {
  const paneRef = useRef<HTMLDivElement>(null);
  const navigateInWindow = useWindowStore((s) => s.navigateInWindow);
  const openApp = useWindowStore((s) => s.openApp);
  const openFile = useCodeStore((s) => s.openFile);

  const goTo = (folder?: string) => {
    navigateInWindow(id, folder);
    // The button that was pressed is about to go away.
    paneRef.current?.focus({ preventScroll: true });
  };

  const project = route ? getMacProject(route) : undefined;
  const items: FinderItem[] = project
    ? [
        {
          name: project.note.file,
          icon: DESKTOP_ASSETS.fileNormal,
          open: () => {
            openFile(`${NOTES_FOLDER}/${project.note.file}`);
            openApp("code");
          },
        },
      ]
    : MAC_PROJECTS.filter(({ folder }) => !route || folder === route).map(
        ({ slug, name }) => ({
          name,
          icon: DESKTOP_ASSETS.folder,
          open: () => goTo(slug),
        }),
      );

  return (
    <div
      ref={paneRef}
      tabIndex={-1}
      className="flex h-full flex-col outline-none"
    >
      {project && (
        <div className="border-b border-(--window-border) px-2 py-1.5">
          <button
            type="button"
            onClick={() => goTo(root)}
            className="flex min-h-6.5 items-center gap-1 rounded-md pr-2.5 pl-1.5 text-xs/4 hover:bg-(--menu-bar-hover)"
          >
            <ChevronLeft size={14} strokeWidth={2.4} aria-hidden />
            {getFolderTitle(root)}
          </button>
        </div>
      )}
      <div className="app-content min-h-0 flex-1 overflow-y-auto px-4 py-5">
        {items.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-x-2 gap-y-3">
            {items.map(({ name, icon, open }) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={open}
                  className="flex w-full flex-col items-center gap-2 rounded-[10px] px-1 py-2.5 hover:bg-(--menu-bar-hover) active:brightness-88"
                >
                  <img
                    src={icon}
                    alt=""
                    draggable={false}
                    className="size-18 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.2)]"
                  />
                  <span className="text-center text-xs/4">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-24 text-center text-[13px]/5 text-foreground/60">
            This folder is empty.
          </p>
        )}
      </div>
      <p className="border-t border-(--window-border) bg-(--title-bar-bg) py-[5px] text-center text-[11px]/4 text-foreground/60">
        {items.length === 1 ? "1 item" : `${items.length} items`}
      </p>
    </div>
  );
}
