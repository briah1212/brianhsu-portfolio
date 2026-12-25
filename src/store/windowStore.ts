import { create } from "zustand";
import { APPS, getAppConfig } from "@/components/mac/config/apps";
import {
  getMaximizedWindowBounds,
  getEffectiveDockArea,
  MENU_BAR_HEIGHT,
  DOCK_AREA,
} from "@/components/mac/window/resizeUtils";
import type {
  AppId,
  DesktopIconId,
  Point,
  ProjectCategory,
  WindowState,
} from "@/types";
import {
  getDefaultFolderPositions,
  getDefaultDesktopIconPositions,
  clampStoredPositions,
} from "@/components/mac/config/desktopLayout";

const THEME_STORAGE_KEY = "portfolio-theme";
const FOLDER_POSITIONS_KEY = "portfolio:folder-positions";
const DESKTOP_ICON_POSITIONS_KEY = "portfolio:desktop-icon-positions";

function hasMaximizedWindow(windows: WindowState[]): boolean {
  return windows.some((w) => w.isMaximized && !w.isMinimized);
}

function readStoredTheme(): "light" | "dark" | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : null;
}

interface WindowStore {
  windows: WindowState[];
  activeWindowId: string | null;
  topZIndex: number;
  theme: "light" | "dark";
  dockVisible: boolean;
  folderPositions: Record<ProjectCategory, { x: number; y: number }>;
  desktopIconPositions: Record<DesktopIconId, { x: number; y: number }>;

  /**
   * Opens an app, or brings its window forward if it has one. Projects gets a
   * window for each folder it is opened on. From the dock, `origin` is the icon
   * the window grows out of, and a minimized folder comes back first.
   */
  openApp: (appId: AppId, options?: { route?: string; origin?: Point }) => void;
  closeWindow: (id: string) => void;
  /** `origin` is the dock icon the window shrinks into. */
  minimizeWindow: (id: string, origin?: Point) => void;
  toggleMaximizeWindow: (id: string) => void;
  commitRestoreBounds: (id: string) => void;
  restoreWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, updates: Partial<WindowState>) => void;
  navigateInWindow: (id: string, route?: string) => void;
  toggleTheme: () => void;
  hydrateTheme: () => void;
  setDockVisible: (visible: boolean) => void;
  updateFolderPosition: (
    categoryId: ProjectCategory,
    x: number,
    y: number
  ) => void;
  hydrateFolderPositions: () => void;
  updateDesktopIconPosition: (
    iconId: DesktopIconId,
    x: number,
    y: number
  ) => void;
  hydrateDesktopIconPositions: () => void;
  closeAllWindows: () => void;
  openAllApps: () => void;
  bringAllToFront: () => void;
}

let windowCount = 0;

function getDefaultPosition(index: number): Point {
  return {
    x: 120 + index * 32,
    y: 80 + index * 28,
  };
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  activeWindowId: null,
  topZIndex: 100,
  theme: "dark",
  dockVisible: true,
  folderPositions: getDefaultFolderPositions(),
  desktopIconPositions: getDefaultDesktopIconPositions(),

  openApp: (appId, { route, origin } = {}) => {
    const config = getAppConfig(appId);
    if (!config) return;

    const nextZ = get().topZIndex + 1;
    const ofApp = get().windows.filter((w) => w.appId === appId);
    const existing =
      ofApp.find((w) => w.root === route) ??
      (origin && ofApp.findLast((w) => w.isMinimized));

    if (existing) {
      set((state) => ({
        windows: state.windows.map((w) =>
          w.id === existing.id
            ? {
                ...w,
                route: route ?? w.route,
                isMinimized: false,
                zIndex: nextZ,
                origin: w.isMinimized ? origin : undefined,
              }
            : w,
        ),
        activeWindowId: existing.id,
        topZIndex: nextZ,
      }));
      return;
    }

    const vw = globalThis.innerWidth || 1440;
    const vh = globalThis.innerHeight || 900;
    const pos =
      config.position?.({ width: vw, height: vh }) ??
      getDefaultPosition(get().windows.length);

    // Fit the default bounds to the current viewport so the (generous) sizes
    // never spawn a window partly off-screen on smaller displays.
    // Keep the default spawn above the dock; windows can still be dragged
    // behind it afterwards.
    const width = Math.min(config.defaultSize.width, vw - 32);
    const height = Math.min(
      config.defaultSize.height,
      vh - MENU_BAR_HEIGHT - DOCK_AREA - 12,
    );
    const x = Math.max(0, Math.min(pos.x, vw - width));
    const y = Math.max(
      MENU_BAR_HEIGHT,
      Math.min(pos.y, vh - DOCK_AREA - height),
    );

    const id = `${appId}-${++windowCount}`;
    set((state) => ({
      windows: [
        ...state.windows,
        {
          id,
          appId,
          x,
          y,
          width,
          height,
          zIndex: nextZ,
          isMinimized: false,
          isMaximized: false,
          route,
          root: route,
          origin,
        },
      ],
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  closeWindow: (id) =>
    set((state) => {
      const remaining = state.windows.filter((w) => w.id !== id);
      const activeWindowId =
        state.activeWindowId === id
          ? remaining
              .filter((w) => !w.isMinimized)
              .sort((a, b) => a.zIndex - b.zIndex)
              .at(-1)?.id ?? null
          : state.activeWindowId;
      return {
        windows: remaining,
        activeWindowId,
        dockVisible: hasMaximizedWindow(remaining)
          ? state.dockVisible
          : true,
      };
    }),

  minimizeWindow: (id, origin) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true, origin } : w
      ),
      activeWindowId:
        state.activeWindowId === id ? null : state.activeWindowId,
    })),

  toggleMaximizeWindow: (id) => {
    const nextZ = get().topZIndex + 1;
    const target = get().windows.find((w) => w.id === id);
    if (!target) return;

    if (target.isMaximized) {
      set((state) => {
        const windows = state.windows.map((w) => {
          if (w.id !== id) return w;
          return { ...w, isMaximized: false, zIndex: nextZ };
        });
        return {
          windows,
          activeWindowId: id,
          topZIndex: nextZ,
          dockVisible: hasMaximizedWindow(windows) ? state.dockVisible : true,
        };
      });
      return;
    }

    const maximized = getMaximizedWindowBounds(undefined, undefined, 0);
    set((state) => ({
      dockVisible: false,
      windows: state.windows.map((w) => {
        if (w.id !== id) return w;
        return {
          ...w,
          isMaximized: true,
          preMaximizeBounds: {
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height,
          },
          x: maximized.x,
          y: maximized.y,
          width: maximized.width,
          height: maximized.height,
          zIndex: nextZ,
        };
      }),
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  commitRestoreBounds: (id) =>
    set((state) => ({
      windows: state.windows.map((w) => {
        if (w.id !== id || !w.preMaximizeBounds) return w;
        const bounds = w.preMaximizeBounds;
        return {
          ...w,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          preMaximizeBounds: undefined,
        };
      }),
    })),

  restoreWindow: (id) => {
    const nextZ = get().topZIndex + 1;
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w
      ),
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  focusWindow: (id) => {
    const nextZ = get().topZIndex + 1;
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, zIndex: nextZ } : w
      ),
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  updateWindow: (id, updates) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, ...updates } : w
      ),
    })),

  navigateInWindow: (id, route) => get().updateWindow(id, { route }),

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      }
      return { theme };
    }),

  hydrateTheme: () => {
    const stored = readStoredTheme();
    if (stored) set({ theme: stored });
  },

  updateFolderPosition: (categoryId, x, y) =>
    set((state) => {
      const folderPositions = {
        ...state.folderPositions,
        [categoryId]: { x, y },
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(
          FOLDER_POSITIONS_KEY,
          JSON.stringify(folderPositions)
        );
      }
      return { folderPositions };
    }),

  hydrateFolderPositions: () => {
    if (typeof window === "undefined") return;
    // Runs on mount and on viewport resize: fit the defaults to the current
    // screen and keep any saved positions on it.
    const vw = globalThis.innerWidth;
    const vh = globalThis.innerHeight;
    const defaults = getDefaultFolderPositions({ width: vw, height: vh });
    let stored: Partial<Record<ProjectCategory, { x: number; y: number }>> = {};
    try {
      const raw = localStorage.getItem(FOLDER_POSITIONS_KEY);
      if (raw) stored = clampStoredPositions(JSON.parse(raw), vw, vh);
    } catch {
      /* ignore invalid stored positions */
    }
    set({ folderPositions: { ...defaults, ...stored } });
  },

  updateDesktopIconPosition: (iconId, x, y) =>
    set((state) => {
      const desktopIconPositions = {
        ...state.desktopIconPositions,
        [iconId]: { x, y },
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(
          DESKTOP_ICON_POSITIONS_KEY,
          JSON.stringify(desktopIconPositions)
        );
      }
      return { desktopIconPositions };
    }),

  hydrateDesktopIconPositions: () => {
    if (typeof window === "undefined") return;
    // Runs on mount and on viewport resize: fit the defaults to the current
    // screen and keep any saved positions on it.
    const vw = globalThis.innerWidth;
    const vh = globalThis.innerHeight;
    const defaults = getDefaultDesktopIconPositions({
      width: vw,
      height: vh,
    });
    let stored: Partial<Record<DesktopIconId, { x: number; y: number }>> = {};
    try {
      const raw = localStorage.getItem(DESKTOP_ICON_POSITIONS_KEY);
      if (raw) stored = clampStoredPositions(JSON.parse(raw), vw, vh);
    } catch {
      /* ignore invalid stored positions */
    }
    set({ desktopIconPositions: { ...defaults, ...stored } });
  },

  setDockVisible: (visible) => {
    const { dockVisible } = get();
    if (dockVisible === visible) return;

    const dockArea = getEffectiveDockArea();
    const maximizedBounds = getMaximizedWindowBounds(
      undefined,
      undefined,
      dockArea
    );

    set((state) => ({
      dockVisible: visible,
      windows: state.windows.map((w) =>
        w.isMaximized ? { ...w, ...maximizedBounds } : w
      ),
    }));
  },

  closeAllWindows: () =>
    set({ windows: [], activeWindowId: null, dockVisible: true }),

  openAllApps: () => {
    for (const app of APPS) if (!app.isProject) get().openApp(app.id);
  },

  bringAllToFront: () => {
    const visible = get().windows.filter((w) => !w.isMinimized);
    if (visible.length === 0) return;

    let nextZ = get().topZIndex;
    const zById = new Map<string, number>();
    for (const win of visible) {
      nextZ += 1;
      zById.set(win.id, nextZ);
    }

    set((state) => ({
      windows: state.windows.map((w) =>
        zById.has(w.id) ? { ...w, zIndex: zById.get(w.id)! } : w
      ),
      topZIndex: nextZ,
      activeWindowId: visible[visible.length - 1]?.id ?? state.activeWindowId,
    }));
  },
}));
