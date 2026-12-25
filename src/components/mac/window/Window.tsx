"use client";

import { isDesktopShown } from "@/lib/macArrival";
import { memo, useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useWindowStore } from "@/store/windowStore";
import { getAppConfig } from "@/components/mac/config/apps";
import { getWindowTitle } from "@/components/mac/config/windowTitle";
import { getDockIconCenter } from "@/components/mac/shell/dockIcon";
import { AppContainer } from "@/components/mac/apps/AppContainer";
import { WindowResizeHandles } from "./WindowResizeHandles";
import {
  getMaximizedWindowBounds,
  getWindowBoundsTarget,
  MENU_BAR_HEIGHT,
} from "./resizeUtils";
import type { WindowState } from "@/types";
import type { Transition } from "framer-motion";

const MAXIMIZE_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

/**
 * How large a window is as it opens and closes. Whole transforms, not a scale
 * for each side: those the browser animates without the page's help.
 */
const FULL_SIZE = "scale(1, 1)";
const IN_DOCK = "scale(0.06, 0.03)";
const OPENS_FROM = "scale(0.92, 0.92)";
const CLOSES_TO = "scale(0.88, 0.88)";

type Rect = Pick<WindowState, "x" | "y" | "width" | "height">;

/**
 * While a window is dragged or resized it moves by its motion values alone, and
 * the store hears about it once, at the end. So nothing else on the desktop
 * renders on the way.
 */
const Window = memo(function Window({ window: win }: { window: WindowState }) {
  // These never change, so there is nothing to subscribe to.
  const {
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    updateWindow,
    commitRestoreBounds,
  } = useWindowStore.getState();
  const isActive = useWindowStore((s) => s.activeWindowId === win.id);
  const reduceMotion = useReducedMotion();

  const config = getAppConfig(win.appId);
  const canResize = config?.resizable !== false;
  const title = getWindowTitle(win);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isViewportSync, setIsViewportSync] = useState(false);
  const [isAnimatingBounds, setIsAnimatingBounds] = useState(false);
  // How far it is being dragged. Moving it this way repaints nothing, so its
  // own place only changes once it is let go.
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragged = useMotionTemplate`${dragX}px ${dragY}px`;
  const sized = (transform: string) => ({
    transform: reduceMotion ? FULL_SIZE : transform,
  });
  const boundsLeft = useMotionValue(win.x);
  const boundsTop = useMotionValue(win.y);
  const boundsWidth = useMotionValue(win.width);
  const boundsHeight = useMotionValue(win.height);
  const boundsRadius = useMotionValue(win.isMaximized ? 0 : 12);

  const isRestoring = !win.isMaximized && win.preMaximizeBounds !== undefined;

  useEffect(() => {
    if (!win.isMaximized) return;

    const syncMaximizedBounds = () => {
      setIsViewportSync(true);
      updateWindow(win.id, getMaximizedWindowBounds());
    };

    globalThis.addEventListener("resize", syncMaximizedBounds);
    return () => globalThis.removeEventListener("resize", syncMaximizedBounds);
  }, [win.isMaximized, win.id, updateWindow]);

  useEffect(() => {
    if (!isViewportSync) return;
    const frame = requestAnimationFrame(() => setIsViewportSync(false));
    return () => cancelAnimationFrame(frame);
  }, [isViewportSync, win.x, win.y, win.width, win.height]);

  useEffect(() => {
    const targets = getWindowBoundsTarget(win);
    const isMaximizeTransition = win.isMaximized || isRestoring;
    const instant =
      isDragging || isResizing || isViewportSync || Boolean(reduceMotion);

    if (instant) {
      boundsLeft.jump(targets.x);
      boundsTop.jump(targets.y);
      boundsWidth.jump(targets.width);
      boundsHeight.jump(targets.height);
      boundsRadius.jump(targets.radius);
      // Without an animation to wait for, the restored size counts right away.
      if (isRestoring) commitRestoreBounds(win.id);
      return;
    }

    if (isMaximizeTransition) {
      // Tracks a spring animation started by this same effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAnimatingBounds(true);
    }

    const controls = [
      animate(boundsLeft, targets.x, MAXIMIZE_SPRING),
      animate(boundsTop, targets.y, MAXIMIZE_SPRING),
      animate(boundsWidth, targets.width, MAXIMIZE_SPRING),
      animate(boundsHeight, targets.height, MAXIMIZE_SPRING),
      animate(boundsRadius, targets.radius, MAXIMIZE_SPRING),
    ];

    let cancelled = false;

    void Promise.all(controls).then(() => {
      if (cancelled) return;

      if (isMaximizeTransition) {
        const current = useWindowStore
          .getState()
          .windows.find((w) => w.id === win.id);
        if (current && !current.isMaximized && current.preMaximizeBounds) {
          commitRestoreBounds(win.id);
        }
        setIsAnimatingBounds(false);
      }
    });

    return () => {
      cancelled = true;
      for (const control of controls) {
        control.stop();
      }
    };
    // `win` changes identity on every store update; the listed fields are
    // the ones that should restart the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    win.x,
    win.y,
    win.width,
    win.height,
    win.isMaximized,
    win.preMaximizeBounds,
    isRestoring,
    isDragging,
    isResizing,
    isViewportSync,
    reduceMotion,
    boundsLeft,
    boundsTop,
    boundsWidth,
    boundsHeight,
    boundsRadius,
  ]);

  const moveTo = ({ x, y, width, height }: Partial<Rect>) => {
    if (x !== undefined) boundsLeft.jump(x);
    if (y !== undefined) boundsTop.jump(y);
    if (width !== undefined) boundsWidth.jump(width);
    if (height !== undefined) boundsHeight.jump(height);
  };

  const saveBounds = () =>
    updateWindow(win.id, {
      x: boundsLeft.get(),
      y: boundsTop.get(),
      width: boundsWidth.get(),
      height: boundsHeight.get(),
    });

  const handleDragStart = (e: React.PointerEvent) => {
    if (isResizing || isAnimatingBounds || win.isMaximized) return;

    e.preventDefault();
    setIsDragging(true);
    const start = { x: e.clientX, y: e.clientY };

    const onPointerMove = (ev: PointerEvent) => {
      const maxX = globalThis.innerWidth - win.width;
      const maxY = globalThis.innerHeight - win.height;
      const x = Math.max(0, Math.min(maxX, win.x + ev.clientX - start.x));
      const y = Math.max(
        MENU_BAR_HEIGHT,
        Math.min(maxY, win.y + ev.clientY - start.y),
      );
      dragX.set(x - win.x);
      dragY.set(y - win.y);
    };

    const onPointerUp = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      moveTo({ x: win.x + dragX.get(), y: win.y + dragY.get() });
      dragX.set(0);
      dragY.set(0);
      saveBounds();
      setIsDragging(false);
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
  };

  const handleToggleMaximize = () => {
    if (canResize) toggleMaximizeWindow(win.id);
  };

  // A minimized window stays in the page, out of sight, so nothing typed or
  // drawn in it is lost.
  return (
    <motion.section
      aria-label={`${title} window`}
      data-part={`window-${win.appId}`}
      className={`window absolute flex flex-col ${
        config?.isBare ? "window-bare" : "overflow-hidden"
      } ${isActive ? "window-active" : "window-inactive"} ${
        isResizing ? "window-resizing" : ""
      } ${isDragging ? "window-dragging" : ""}`}
      style={{
        translate: dragged,
        left: boundsLeft,
        top: boundsTop,
        width: boundsWidth,
        height: boundsHeight,
        borderRadius: boundsRadius,
        zIndex: win.zIndex,
        transformOrigin: win.origin
          ? `${win.origin.x - boundsLeft.get() - dragX.get()}px ${win.origin.y - boundsTop.get() - dragY.get()}px`
          : "center",
      }}
      initial={
        // The way in already showed this window open.
        isDesktopShown()
          ? false
          : win.origin
            ? { opacity: 0.4, ...sized(IN_DOCK) }
            : { opacity: 0, ...sized(OPENS_FROM) }
      }
      animate={
        win.isMinimized
          ? {
              opacity: 0,
              ...sized(IN_DOCK),
              transition: { duration: 0.22, ease: "easeIn" },
              transitionEnd: { visibility: "hidden" },
            }
          : {
              opacity: 1,
              ...sized(FULL_SIZE),
              visibility: "visible",
              transition: win.origin
                ? { duration: 0.38, ease: [0.2, 1.1, 0.4, 1] }
                : { duration: 0.25 },
            }
      }
      exit={{
        opacity: 0,
        ...sized(CLOSES_TO),
        transition: { duration: 0.2 },
      }}
      onAnimationComplete={() => {
        // Grown to full size: from here on it closes around its own middle.
        if (win.origin && !win.isMinimized) {
          updateWindow(win.id, { origin: undefined });
        }
      }}
      onPointerDown={() => focusWindow(win.id)}
    >
      <div
        className="title-bar relative flex h-9 shrink-0 cursor-default select-none items-center gap-2 px-3"
        onPointerDown={handleDragStart}
        onDoubleClick={handleToggleMaximize}
      >
        <div
          className="title-bar-controls pointer-events-auto absolute left-3 top-1/2 z-30 flex -translate-y-1/2 items-center gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          // No click sparks over the buttons.
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => closeWindow(win.id)}
            className="traffic-light traffic-close"
            aria-label={`Close ${title}`}
          />
          <button
            onClick={() => minimizeWindow(win.id, getDockIconCenter(win.appId))}
            className="traffic-light traffic-minimize"
            aria-label={`Minimize ${title}`}
          />
          <button
            onClick={handleToggleMaximize}
            className={`traffic-light traffic-maximize ${
              win.isMaximized ? "traffic-maximize-active" : ""
            } ${canResize ? "" : "opacity-30 cursor-not-allowed"}`}
            aria-label={`${win.isMaximized ? "Restore" : "Maximize"} ${title}`}
            aria-pressed={win.isMaximized}
            disabled={!canResize}
          />
        </div>
        <div className="w-[52px] shrink-0" />
        <span className="flex-1 truncate text-center text-xs font-medium text-foreground/70">
          {title}
        </span>
        <div className="w-[52px] shrink-0" />
      </div>

      <div
        className={`min-h-0 flex-1 ${config?.isBare ? "" : "overflow-hidden"}`}
      >
        <AppContainer window={win} />
      </div>

      {canResize && !win.isMaximized && !isAnimatingBounds && !isRestoring && (
        <WindowResizeHandles
          rect={win}
          onStart={() => {
            focusWindow(win.id);
            setIsResizing(true);
          }}
          onResize={moveTo}
          onEnd={() => {
            saveBounds();
            setIsResizing(false);
          }}
        />
      )}
    </motion.section>
  );
});

export function WindowManager() {
  const windows = useWindowStore((s) => s.windows);

  return (
    <AnimatePresence>
      {windows.map((win) => (
        <Window key={win.id} window={win} />
      ))}
    </AnimatePresence>
  );
}
