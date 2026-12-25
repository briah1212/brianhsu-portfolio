"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Wallpaper } from "./Wallpaper";
import { ClipboardPicker } from "@/components/mac/clipboard/ClipboardPicker";
import { DesktopFolders } from "./DesktopFolders";
import { getDockIconCenter } from "./dockIcon";
import { MenuBar } from "./MenuBar";
import { Dock } from "./Dock";
import { NotificationBanner } from "./NotificationBanner";
import { useWelcome } from "./useWelcome";
import { Widgets } from "@/components/mac/widgets/Widgets";
import { WindowManager } from "@/components/mac/window/Window";
import { LoadingScreen } from "@/components/mac/shell/LoadingScreen";
import { ClickSpark } from "@/components/mac/shell/ClickSpark";
import { hasArrived } from "@/lib/macArrival";
import { useWindowStore } from "@/store/windowStore";

const neverChanges = () => () => {};

export function Desktop({ onLoaded }: { onLoaded: () => void }) {
  // Whoever comes through the laptop on Home gets the desktop right away.
  const skipsBoot = useSyncExternalStore(neverChanges, hasArrived, () => false);
  const [isBooting, setIsBooting] = useState(true);
  const [isRevealed, setIsRevealed] = useState(false);
  const showLoading = isBooting && !skipsBoot;
  const desktopReady = isRevealed || skipsBoot;
  const theme = useWindowStore((s) => s.theme);
  const hydrateTheme = useWindowStore((s) => s.hydrateTheme);
  const hydrateFolderPositions = useWindowStore((s) => s.hydrateFolderPositions);
  const hydrateDesktopIconPositions = useWindowStore(
    (s) => s.hydrateDesktopIconPositions
  );
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const windows = useWindowStore((s) => s.windows);

  const handleRevealDesktop = useCallback(() => {
    setIsRevealed(true);
  }, []);

  const handleLoadingExit = useCallback(() => {
    setIsBooting(false);
  }, []);

  useEffect(() => {
    if (!showLoading) onLoaded();
  }, [showLoading, onLoaded]);

  useEffect(() => {
    hydrateTheme();
    hydrateFolderPositions();
    hydrateDesktopIconPositions();

    // Re-fit desktop icons when the viewport changes so none end up off-screen.
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        hydrateFolderPositions();
        hydrateDesktopIconPositions();
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [hydrateTheme, hydrateFolderPositions, hydrateDesktopIconPositions]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useWelcome(desktopReady);

  useEffect(() => {
    if (!desktopReady) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "w") {
        e.preventDefault();
        if (activeWindowId) closeWindow(activeWindowId);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "m") {
        e.preventDefault();
        const active = windows.find((w) => w.id === activeWindowId);
        if (active) {
          useWindowStore
            .getState()
            .minimizeWindow(active.id, getDockIconCenter(active.appId));
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        const index = parseInt(e.key) - 1;
        const visible = windows.filter((w) => !w.isMinimized);
        if (visible[index]) {
          useWindowStore.getState().focusWindow(visible[index].id);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [desktopReady, activeWindowId, closeWindow, windows]);

  return (
    <>
      {desktopReady && (
        <div className="desktop relative h-screen w-screen overflow-hidden">
          <ClickSpark
            sparkColor={theme === "dark" ? "#7dd3fc" : "#0284c7"}
            sparkSize={10}
            sparkRadius={18}
            sparkCount={8}
            duration={420}
          >
            <Wallpaper />
            <Widgets />
            <DesktopFolders />
            <MenuBar />
            <WindowManager />
            <Dock />
            <NotificationBanner />
            <ClipboardPicker />
          </ClickSpark>
        </div>
      )}
      {showLoading && (
        <LoadingScreen
          onRevealDesktop={handleRevealDesktop}
          onExitComplete={handleLoadingExit}
        />
      )}
    </>
  );
}
