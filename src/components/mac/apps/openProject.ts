import { getNotePath, isClass } from "@/components/mac/config/categories";
import type { MacEntry } from "@/content/projects/types";
import { useClipboardStore } from "@/store/clipboardStore";
import { useWindowStore } from "@/store/windowStore";
import { useCodeStore } from "./code/codeStore";

/** Opens a project's app, or a class's note in Code. */
export function openProject(project: MacEntry): void {
  const { openApp } = useWindowStore.getState();
  if (isClass(project)) {
    useCodeStore.getState().openFile(getNotePath(project));
    openApp("code");
  } else if (project.id === "clipboard") {
    // The picker pastes into other apps, so it comes with one to paste into.
    openApp("textedit");
    useClipboardStore.getState().open();
  } else {
    openApp(project.id);
  }
}
