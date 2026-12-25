"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  animate,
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
  getEffectiveDockArea,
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

/** How small a window is when it goes into its dock icon. */
const IN_DOCK = { scaleX: 0.06, scaleY: 0.03 };

interface WindowProps {
  window: WindowState;
}

export function Window({ window: win }: WindowProps) {
  const {
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    updateWindow,
    activeWindowId,
    theme,
  } = useWindowStore();
  const reduceMotion = useReducedMotion();

  const effectiveDockArea = getEffectiveDockArea();

  const isActive = activeWindowId === win.id;
  const config = getAppConfig(win.appId);
  const title = getWindowTitle(win);
  const winRectRef = useRef({ x: win.x, y: win.y, width: win.width, height: win.height });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isViewportSync, setIsViewportSync] = useState(false);
  const [isAnimatingBounds, setIsAnimatingBounds] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, winX: 0, winY: 0 });
  const dragSizeRef = useRef({ width: win.width, height: win.height });
  const dragRafRef = useRef<number | null>(null);
  const pendingDrag = useRef<{ x: number; y: number } | null>(null);
  const boundsLeft = useMotionValue(win.x);
  const boundsTop = useMotionValue(win.y);
  const boundsWidth = useMotionValue(win.width);
  const boundsHeight = useMotionValue(win.height);
  const boundsRadius = useMotionValue(win.isMaximized ? 0 : 12);
  const winIdRef = useRef(win.id);

  const isRestoring =
    !win.isMaximized && win.preMaximizeBounds !== undefined;

  // Keep the latest id and rect in refs for event handlers and async
  // animation callbacks. Written in a layout effect, not during render.
  useLayoutEffect(() => {
    winIdRef.current = win.id;
    winRectRef.current = isRestoring
      ? {
          x: win.preMaximizeBounds!.x,
          y: win.preMaximizeBounds!.y,
          width: win.preMaximizeBounds!.width,
          height: win.preMaximizeBounds!.height,
        }
      : { x: win.x, y: win.y, width: win.width, height: win.height };
  });

  useEffect(() => {
    if (!win.isMaximized) return;

    const syncMaximizedBounds = () => {
      setIsViewportSync(true);
      const area = getEffectiveDockArea();
      updateWindow(win.id, getMaximizedWindowBounds(undefined, undefined, area));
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
    const targets = getWindowBoundsTarget(win, effectiveDockArea);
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
      if (isRestoring) useWindowStore.getState().commitRestoreBounds(win.id);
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
        const state = useWindowStore.getState();
        const current = state.windows.find((w) => w.id === winIdRef.current);
        if (current && !current.isMaximized && current.preMaximizeBounds) {
          state.commitRestoreBounds(winIdRef.current);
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
    effectiveDockArea,
    boundsLeft,
    boundsTop,
    boundsWidth,
    boundsHeight,
    boundsRadius,
  ]);

  const flushDrag = useCallback(() => {
    dragRafRef.current = null;
    if (pendingDrag.current) {
      updateWindow(win.id, pendingDrag.current);
      pendingDrag.current = null;
    }
  }, [updateWindow, win.id]);

  const handleDragStart = useCallback(
    (e: React.PointerEvent) => {
      if (isResizing || isAnimatingBounds) return;
      if ((e.target as Element).closest(".title-bar-controls")) return;

      if (win.isMaximized) {
        focusWindow(win.id);
        return;
      }

      e.preventDefault();
      focusWindow(win.id);
      setIsDragging(true);
      dragSizeRef.current = { width: win.width, height: win.height };
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        winX: win.x,
        winY: win.y,
      };

      const onPointerMove = (ev: PointerEvent) => {
        const dx = ev.clientX - dragStart.current.x;
        const dy = ev.clientY - dragStart.current.y;
        const { width, height } = dragSizeRef.current;
        const maxX = globalThis.innerWidth - width;
        const maxY = globalThis.innerHeight - height - effectiveDockArea;
        pendingDrag.current = {
          x: Math.max(0, Math.min(maxX, dragStart.current.winX + dx)),
          y: Math.max(MENU_BAR_HEIGHT, Math.min(maxY, dragStart.current.winY + dy)),
        };
        if (dragRafRef.current === null) {
          dragRafRef.current = requestAnimationFrame(flushDrag);
        }
      };

      const onPointerUp = () => {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("pointercancel", onPointerUp);
        if (dragRafRef.current !== null) {
          cancelAnimationFrame(dragRafRef.current);
          dragRafRef.current = null;
        }
        if (pendingDrag.current) {
          updateWindow(win.id, pendingDrag.current);
          pendingDrag.current = null;
        }
        setIsDragging(false);
      };

      document.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerup", onPointerUp);
      document.addEventListener("pointercancel", onPointerUp);
    },
    [
      win.isMaximized,
      isAnimatingBounds,
      isResizing,
      focusWindow,
      win.x,
      win.y,
      win.width,
      win.height,
      win.id,
      updateWindow,
      flushDrag,
      effectiveDockArea,
    ]
  );

  const handleToggleMaximize = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      // Prevent maximize if window is not resizable
      if (config?.resizable === false) return;
      toggleMaximizeWindow(win.id);
    },
    [toggleMaximizeWindow, win.id, config?.resizable]
  );

  // Double-clicking the title bar zooms/unzooms, matching the green button.
  const handleTitleBarDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      // Ignore double-clicks on the traffic-light controls
      if ((e.target as Element).closest(".title-bar-controls")) return;
      if (config?.resizable === false) return;
      toggleMaximizeWindow(win.id);
    },
    [toggleMaximizeWindow, win.id, config?.resizable]
  );

  const getWindowRect = useCallback(() => winRectRef.current, []);

  const handleResize = useCallback(
    (updates: { x: number; y: number; width: number; height: number }) => {
      // Prevent resize if window is not resizable
      if (config?.resizable === false) return;
      updateWindow(win.id, updates);
    },
    [updateWindow, win.id, config?.resizable]
  );

  // A minimized window stays in the page, out of sight, so nothing typed or
  // drawn in it is lost.
  return (
    <motion.section
      aria-label={`${title} window`}
      className={`window absolute flex flex-col ${
        config?.isBare ? "window-bare" : "overflow-hidden"
      } ${
        theme === "dark" ? "window-dark" : "window-light"
      } ${isActive ? "window-active" : "window-inactive"} ${
        isResizing ? "window-resizing" : ""
      } ${isDragging ? "window-dragging" : ""} ${
        win.isMaximized ? "window-maximized" : ""
      }`}
      style={{
        left: boundsLeft,
        top: boundsTop,
        width: boundsWidth,
        height: boundsHeight,
        borderRadius: boundsRadius,
        zIndex: win.zIndex,
        transformOrigin: win.origin
          ? `${win.origin.x - win.x}px ${win.origin.y - win.y}px`
          : "center",
      }}
      initial={
        win.origin
          ? { opacity: 0.4, ...IN_DOCK }
          : { opacity: 0, scaleX: 0.92, scaleY: 0.92 }
      }
      animate={
        win.isMinimized
          ? {
              opacity: 0,
              ...IN_DOCK,
              transition: { duration: 0.22, ease: "easeIn" },
              transitionEnd: { visibility: "hidden" },
            }
          : {
              opacity: 1,
              scaleX: 1,
              scaleY: 1,
              visibility: "visible",
              transition: win.origin
                ? { duration: 0.38, ease: [0.2, 1.1, 0.4, 1] }
                : { duration: 0.25 },
            }
      }
      exit={{
        opacity: 0,
        scaleX: 0.88,
        scaleY: 0.88,
        transition: { duration: 0.2 },
      }}
      onAnimationComplete={() => {
        // Grown to full size: from here on it closes around its own middle.
        if (win.origin && !win.isMinimized) {
          updateWindow(win.id, { origin: undefined });
        }
      }}
      onPointerDown={() => focusWindow(win.id)}
      layout={false}
    >
      <div
        className="title-bar relative flex h-9 shrink-0 cursor-default select-none items-center gap-2 px-3"
        onPointerDown={handleDragStart}
        onDoubleClick={handleTitleBarDoubleClick}
      >
        <div
          className="title-bar-controls pointer-events-auto absolute left-3 top-1/2 z-30 flex -translate-y-1/2 items-center gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              closeWindow(win.id);
            }}
            className="traffic-light traffic-close"
            aria-label={`Close ${title}`}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              minimizeWindow(win.id, getDockIconCenter(win.appId));
            }}
            className="traffic-light traffic-minimize"
            aria-label={`Minimize ${title}`}
          />
          <button
            onClick={handleToggleMaximize}
            className={`traffic-light traffic-maximize ${
              win.isMaximized ? "traffic-maximize-active" : ""
            } ${config?.resizable === false ? "opacity-30 cursor-not-allowed" : ""}`}
            aria-label={`${win.isMaximized ? "Restore" : "Maximize"} ${title}`}
            aria-pressed={win.isMaximized}
            disabled={config?.resizable === false}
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

      <WindowResizeHandles
        windowId={win.id}
        disabled={win.isMaximized || isAnimatingBounds || isRestoring || config?.resizable === false}
        dockArea={effectiveDockArea}
        onFocus={() => focusWindow(win.id)}
        onResizeStart={() => setIsResizing(true)}
        onResizeEnd={() => setIsResizing(false)}
        onResize={handleResize}
        getWindowRect={getWindowRect}
      />
    </motion.section>
  );
}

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
