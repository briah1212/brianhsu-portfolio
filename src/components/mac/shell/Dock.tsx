"use client";

import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { APPS } from "@/components/mac/config/apps";
import { hasMaximizedWindow, useWindowStore } from "@/store/windowStore";
import type { AppConfig, AppId } from "@/types";
import { DOCK_ICON_ATTRIBUTE, getDockIconCenter } from "./dockIcon";
import { ExitButton } from "./ExitButton";

const ICON_SIZE = 52;
const ICON_GAP = 12;
const DOCK_PADDING_X = 16;
const DOCK_PADDING_TOP = 8;
const DOCK_PADDING_BOTTOM = 14;
const ICON_AREA_HEIGHT = 52;
const DOCK_HEIGHT = DOCK_PADDING_TOP + ICON_AREA_HEIGHT + DOCK_PADDING_BOTTOM;
const DOCK_BOTTOM_OFFSET = 12;
const MAX_SCALE = 1.7;
const MAGNIFICATION_OVERFLOW = ICON_SIZE * (MAX_SCALE - 1);
const HIDE_OFFSET =
  DOCK_BOTTOM_OFFSET + DOCK_HEIGHT + MAGNIFICATION_OVERFLOW + 8;
const HIDE_DELAY_MS = 600;

function getRevealProximityPx(): number {
  return globalThis.innerHeight / 10;
}
const SIGMA = 50;

const SPRING = { stiffness: 380, damping: 30, mass: 0.4 };

function gaussianScale(mouseX: number, iconCenterX: number): number {
  const distance = mouseX - iconCenterX;
  const falloff = Math.exp(-(distance * distance) / (2 * SIGMA * SIGMA));
  return 1 + (MAX_SCALE - 1) * falloff;
}

const SEPARATOR_WIDTH = 9;

/** Rest-position center used for scale calculation */
function restCenterX(index: number, separators: number): number {
  return (
    DOCK_PADDING_X +
    index * (ICON_SIZE + ICON_GAP) +
    separators * (SEPARATOR_WIDTH + ICON_GAP) +
    ICON_SIZE / 2
  );
}

/** Only the icon under the pointer grows this much, and shows its name. */
const LABEL_SCALE = 1.45;

interface DockTooltipProps {
  title: string;
  theme: "light" | "dark";
  opacity: MotionValue<number>;
  y: MotionValue<number>;
  visible: boolean;
}

function DockTooltip({ title, theme, opacity, y, visible }: DockTooltipProps) {
  return (
    <motion.div
      className={`dock-tooltip pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-medium ${
        theme === "dark"
          ? "bg-neutral-700/95 text-white"
          : "bg-white text-neutral-800"
      }`}
      style={{
        opacity,
        y,
        bottom: "calc(100% + 18px)",
        visibility: visible ? "visible" : "hidden",
      }}
      aria-hidden={!visible}
    >
      {title}
      <span
        className={`dock-tooltip-arrow absolute left-1/2 top-full -translate-x-1/2 ${
          theme === "dark" ? "border-t-neutral-700/95" : "border-t-white"
        }`}
      />
    </motion.div>
  );
}

interface DockIconProps {
  app: AppConfig;
  /** Its middle, from the left of the dock at rest. */
  center: number;
  mouseX: MotionValue<number>;
  isOpen: boolean;
  theme: "light" | "dark";
  onOpen: (appId: AppId) => void;
}

const DockIcon = memo(function DockIcon({
  app,
  center,
  mouseX,
  isOpen,
  theme,
  onOpen,
}: DockIconProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const scale = useTransform(mouseX, (x) => {
    if (!Number.isFinite(x)) return 1;
    return gaussianScale(x, center);
  });

  const smoothScale = useSpring(scale, SPRING);

  /** Slot grows horizontally to fit magnified icon — drives dock width expansion */
  const slotWidth = useSpring(
    useTransform(smoothScale, (s) => ICON_SIZE * s),
    SPRING
  );

  const tooltipOpacity = useTransform(smoothScale, (s) =>
    Math.max(0, Math.min(1, (s - LABEL_SCALE) / 0.08))
  );

  const tooltipY = useTransform(smoothScale, (s) =>
    s > LABEL_SCALE ? -4 - (s - 1) * 8 : 6
  );

  useMotionValueEvent(smoothScale, "change", (s) => {
    setShowTooltip(s > LABEL_SCALE);
  });

  return (
    <motion.div
      className="dock-icon-slot"
      style={{ width: slotWidth, height: ICON_AREA_HEIGHT }}
    >
      <DockTooltip
        title={app.title}
        theme={theme}
        opacity={tooltipOpacity}
        y={tooltipY}
        visible={showTooltip}
      />

      <motion.button
        type="button"
        onClick={() => onOpen(app.id)}
        className="dock-icon relative flex shrink-0 items-center justify-center rounded-[14px]"
        style={{
          width: ICON_SIZE,
          height: ICON_SIZE,
          scale: smoothScale,
          originY: 1,
          originX: 0.5,
        }}
        aria-label={`Open ${app.title}`}
        {...{ [DOCK_ICON_ATTRIBUTE]: app.id }}
      >
        <img
          src={app.icon}
          alt=""
          className="dock-icon-image"
          draggable={false}
        />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.span
            className="dock-open-indicator"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
});

export function Dock() {
  const dockRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);
  const rafRef = useRef<number | null>(null);
  const pendingX = useRef<number | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dockPointerDownRef = useRef(false);
  const lastPointerYRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const openApp = useWindowStore((s) => s.openApp);
  const windows = useWindowStore((s) => s.windows);
  const theme = useWindowStore((s) => s.theme);
  const dockVisible = useWindowStore((s) => s.dockVisible);
  const setDockVisible = useWindowStore((s) => s.setDockVisible);

  const isCovered = hasMaximizedWindow(windows);

  const clearHideTimeout = useCallback(() => {
    if (hideTimeoutRef.current !== null) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, []);

  const showDock = useCallback(() => {
    clearHideTimeout();
    setDockVisible(true);
  }, [clearHideTimeout, setDockVisible]);

  const isInRevealProximity = useCallback((clientY: number) => {
    return globalThis.innerHeight - clientY <= getRevealProximityPx();
  }, []);

  const scheduleHide = useCallback(() => {
    if (!isCovered) return;
    if (dockPointerDownRef.current) return;
    const y = lastPointerYRef.current;
    if (y !== null && isInRevealProximity(y)) return;
    clearHideTimeout();
    hideTimeoutRef.current = setTimeout(() => {
      hideTimeoutRef.current = null;
      const latestY = lastPointerYRef.current;
      if (latestY !== null && isInRevealProximity(latestY)) return;
      if (!dockPointerDownRef.current) {
        setDockVisible(false);
      }
    }, HIDE_DELAY_MS);
  }, [
    isCovered,
    clearHideTimeout,
    setDockVisible,
    isInRevealProximity,
  ]);

  const flushMouseX = useCallback(() => {
    rafRef.current = null;
    if (pendingX.current !== null) {
      mouseX.set(pendingX.current);
    }
  }, [mouseX]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = dockRef.current?.getBoundingClientRect();
      if (!rect) return;
      pendingX.current = e.clientX - rect.left;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flushMouseX);
      }
    },
    [flushMouseX]
  );

  const handleMouseLeave = useCallback(() => {
    pendingX.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    mouseX.set(Number.POSITIVE_INFINITY);
  }, [mouseX]);

  const handleDockEnter = useCallback(() => {
    showDock();
  }, [showDock]);

  const handleDockLeave = useCallback(() => {
    handleMouseLeave();
    scheduleHide();
  }, [handleMouseLeave, scheduleHide]);

  const handleDockPointerDown = useCallback(() => {
    dockPointerDownRef.current = true;
    clearHideTimeout();
  }, [clearHideTimeout]);

  const handleDockPointerUp = useCallback(() => {
    dockPointerDownRef.current = false;
  }, []);

  const handleOpen = useCallback(
    (appId: AppId) => openApp(appId, { origin: getDockIconCenter(appId) }),
    [openApp]
  );

  const isAppOpen = useCallback(
    (appId: AppId) =>
      windows.some((w) => w.appId === appId && !w.isMinimized),
    [windows]
  );

  const apps = APPS.filter(
    ({ id, isProject }) => !isProject || windows.some((w) => w.appId === id),
  );
  const firstProject = apps.find(({ isProject }) => isProject);
  /** Between the primary apps, the desk accessories and the projects. */
  const hasSeparator = (app: AppConfig) =>
    app.id === "calculator" || app === firstProject;

  useLayoutEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    return () => clearHideTimeout();
  }, [clearHideTimeout]);

  useEffect(() => {
    if (!isCovered && !dockVisible) {
      setDockVisible(true);
    }
  }, [isCovered, dockVisible, setDockVisible]);

  useEffect(() => {
    if (!isCovered) return;

    const handlePointerMove = (e: PointerEvent) => {
      lastPointerYRef.current = e.clientY;
      if (isInRevealProximity(e.clientY)) {
        showDock();
      }
    };

    globalThis.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () =>
      globalThis.removeEventListener("pointermove", handlePointerMove);
  }, [isCovered, isInRevealProximity, showDock]);

  const restWidth =
    restCenterX(apps.length - 1, apps.filter(hasSeparator).length) +
    ICON_SIZE / 2 +
    DOCK_PADDING_X;

  const revealZoneActive = isCovered;
  const showRevealHint = revealZoneActive && !dockVisible;
  const revealZoneHeight = getRevealProximityPx();

  return (
    <>
      {revealZoneActive && (
        <div
          className="dock-reveal-zone"
          style={{ height: revealZoneHeight }}
          onMouseEnter={showDock}
          onPointerMove={showDock}
          aria-hidden
        />
      )}
      {showRevealHint && (
        <div className="dock-reveal-hint" aria-hidden>
          <span className="dock-reveal-hint-pill" />
        </div>
      )}
      <motion.div
        className={`fixed bottom-3 left-0 right-0 z-[9998] flex justify-center overflow-visible ${
          dockVisible ? "pointer-events-auto" : "pointer-events-none"
        }`}
        animate={{ y: dockVisible ? 0 : HIDE_OFFSET }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 380, damping: 32, mass: 0.8 }
        }
        onMouseEnter={handleDockEnter}
        onMouseLeave={handleDockLeave}
        onPointerDown={handleDockPointerDown}
        onPointerUp={handleDockPointerUp}
        onPointerCancel={handleDockPointerUp}
      >
      <motion.nav
        aria-label="Dock"
        data-part="dock"
        ref={dockRef}
        layout
        transition={SPRING}
        className={`dock pointer-events-auto flex items-end rounded-[18px] ${
          theme === "dark" ? "dock-dark" : "dock-light"
        }`}
        style={{
          height: DOCK_HEIGHT,
          paddingTop: DOCK_PADDING_TOP,
          paddingBottom: DOCK_PADDING_BOTTOM,
          paddingLeft: DOCK_PADDING_X,
          paddingRight: DOCK_PADDING_X,
          gap: ICON_GAP,
          overflow: "visible",
        }}
        onMouseMove={handleMouseMove}
      >
        {apps.map((app, index) => (
          <Fragment key={app.id}>
            {hasSeparator(app) && (
              <div
                className="dock-separator"
                style={{
                  width: '1px',
                  height: '48px',
                  marginLeft: '4px',
                  marginRight: '4px',
                  alignSelf: 'center',
                }}
              />
            )}
            <DockIcon
              app={app}
              center={restCenterX(
                index,
                apps.slice(0, index + 1).filter(hasSeparator).length,
              )}
              mouseX={mouseX}
              isOpen={isAppOpen(app.id)}
              theme={theme}
              onOpen={handleOpen}
            />
          </Fragment>
        ))}
      </motion.nav>
      <ExitButton dockWidth={restWidth} isShown={dockVisible} />
      </motion.div>
    </>
  );
}
