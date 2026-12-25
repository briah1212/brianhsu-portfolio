import { useEffect } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { useWindowStore } from "@/store/windowStore";

const OPEN_AFTER_MS = 300;
const NOTE_AFTER_MS = 900;
const NOTE_STAYS_MS = 9000;
const NOTE_ID = "welcome";

/**
 * What happens once the desktop is up: About and Home open, then a
 * notification says where to look. It leaves on its own, or as soon as
 * Projects is open.
 */
export function useWelcome(isReady: boolean): void {
  useEffect(() => {
    if (!isReady) return;
    const { openApp } = useWindowStore.getState();
    const { notify, dismiss } = useNotificationStore.getState();

    const timers = [
      setTimeout(() => {
        // Home last, so it lands on top.
        openApp("about");
        openApp("home");
      }, OPEN_AFTER_MS),
      setTimeout(() => {
        notify({
          id: NOTE_ID,
          appId: "projects",
          title: "Take a look around",
          body: "Open Projects and try something.",
        });
      }, OPEN_AFTER_MS + NOTE_AFTER_MS),
      setTimeout(
        () => dismiss(NOTE_ID),
        OPEN_AFTER_MS + NOTE_AFTER_MS + NOTE_STAYS_MS,
      ),
    ];
    const stopWatching = useWindowStore.subscribe(({ windows }) => {
      if (windows.some(({ appId }) => appId === "projects")) {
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
