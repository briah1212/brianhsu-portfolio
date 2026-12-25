import { useEffect } from "react";
import { hasArrived, isDesktopShown } from "@/lib/macArrival";
import { useNotificationStore } from "@/store/notificationStore";
import { useWindowStore } from "@/store/windowStore";
import { getAppConfig } from "@/components/mac/config/apps";
import type { AppId } from "@/types";

const OPEN_AFTER_MS = 300;
/** Through the laptop there is no boot screen to wait for. */
const OPEN_AFTER_ARRIVAL_MS = 160;
const NOTE_AFTER_MS = 900;
const NOTE_STAYS_MS = 9000;
const NOTE_ID = "welcome";

/** The visitor is in Projects, or already in one of them. */
const isFound = (appId: AppId) =>
  appId === "projects" || Boolean(getAppConfig(appId)?.isProject);

/**
 * What happens once the desktop is up: About and Home open, then a
 * notification says where to look. It leaves on its own, or as soon as
 * Projects or a project is open.
 */
export function useWelcome(isReady: boolean): void {
  useEffect(() => {
    if (!isReady) return;
    const { openApp } = useWindowStore.getState();
    const { notify, dismiss } = useNotificationStore.getState();
    const openAfter = hasArrived() ? OPEN_AFTER_ARRIVAL_MS : OPEN_AFTER_MS;
    const openWindows = () => {
      // Home last, so it lands on top.
      openApp("about");
      openApp("home");
    };
    // The way in ended on a picture of them, so they are there from the start.
    if (isDesktopShown()) openWindows();

    const timers = [
      isDesktopShown() ? undefined : setTimeout(openWindows, openAfter),
      setTimeout(() => {
        notify({
          id: NOTE_ID,
          appId: "projects",
          title: "Take a look around",
          body: "Open Projects and try something.",
        });
      }, openAfter + NOTE_AFTER_MS),
      setTimeout(
        () => dismiss(NOTE_ID),
        openAfter + NOTE_AFTER_MS + NOTE_STAYS_MS,
      ),
    ];
    const stopWatching = useWindowStore.subscribe(({ windows }) => {
      if (windows.some(({ appId }) => isFound(appId))) {
        clearTimeout(timers[1]);
        dismiss(NOTE_ID);
      }
    });
    return () => {
      timers.forEach(clearTimeout);
      stopWatching();
    };
  }, [isReady]);
}
