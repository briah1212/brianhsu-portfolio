import { create } from "zustand";
import { getSavedTheme, THEME_KEY } from "@/lib/macArrival";
import { APPS, getAppConfig } from "@/components/mac/config/apps";
import {
  getMaximizedWindowBounds,
  MENU_BAR_HEIGHT,
  DOCK_AREA,
} from "@/components/mac/window/resizeUtils";
import type {
  AppId,
  DesktopIconId,
  Point,
  ProjectCategory,
  Size,
  WindowState,
} from "@/types";
import {
  getDefaultFolderPositions,
  getDefaultDesktopIconPositions,
  clampStoredPositions,
} from "@/components/mac/config/desktopLayout";

const FOLDER_POSITIONS_KEY = "mac:folder-positions";
const DESKTOP_ICON_POSITIONS_KEY = "mac:icon-positions";
/** From before the redesign, for a desktop that was laid out another way. */
const OLD_KEYS = [
  "portfolio:folder-positions",
  "portfolio:desktop-icon-positions",
];

export function hasMaximizedWindow(windows: WindowState[]): boolean {
  return windows.some((w) => w.isMaximized && !w.isMinimized);
}

type Positions<K extends string> = Record<K, Point>;

/** The defaults for this screen, with any saved positions still on it. */
function loadPositions<K extends string>(
  key: string,
  getDefaults: (viewport: Size) => Positions<K>,
): Positions<K> {
  const { innerWidth: width, innerHeight: height } = globalThis;
  const defaults = getDefaults({ width, height });
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return { ...defaults, ...clampStoredPositions<K>(saved, width, height) };
  } catch {
    return defaults;
  }
}

/** Only what was moved. The rest keeps following the size of the screen. */
function savePosition(key: string, id: string, position: Point): void {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    localStorage.setItem(key, JSON.stringify({ ...saved, [id]: position }));
  } catch {
    // Then it is back in its place next time.
  }
}

function forgetOldPositions(): void {
  try {
    for (const key of OLD_KEYS) localStorage.removeItem(key);
  } catch {
    // Without storage there is nothing to forget.
  }
}

interface WindowStore {
  windows: WindowState[];
  activeWindowId: string | null;
  topZIndex: number;
  theme: "light" | "dark";
  dockVisible: boolean;
  folderPositions: Positions<ProjectCategory>;
  desktopIconPositions: Positions<DesktopIconId>;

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
    y: number,
  ) => void;
  updateDesktopIconPosition: (
    iconId: DesktopIconId,
    x: number,
    y: number,
  ) => void;
  /** Fits the icons to the screen, and brings back where they were left. */
  hydratePositions: () => void;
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
          ? (remaining
              .filter((w) => !w.isMinimized)
              .sort((a, b) => a.zIndex - b.zIndex)
              .at(-1)?.id ?? null)
          : state.activeWindowId;
      return {
        windows: remaining,
        activeWindowId,
        dockVisible: hasMaximizedWindow(remaining) ? state.dockVisible : true,
      };
    }),

  minimizeWindow: (id, origin) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true, origin } : w,
      ),
      activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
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

    const maximized = getMaximizedWindowBounds();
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
        w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w,
      ),
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  focusWindow: (id) => {
    const nextZ = get().topZIndex + 1;
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, zIndex: nextZ } : w,
      ),
      activeWindowId: id,
      topZIndex: nextZ,
    }));
  },

  updateWindow: (id, updates) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, ...updates } : w,
      ),
    })),

  navigateInWindow: (id, route) => get().updateWindow(id, { route }),

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        localStorage.setItem(THEME_KEY, theme);
      }
      return { theme };
    }),

  hydrateTheme: () => {
    const stored = getSavedTheme();
    if (stored) set({ theme: stored });
  },

  updateFolderPosition: (categoryId, x, y) => {
    const folderPositions = {
      ...get().folderPositions,
      [categoryId]: { x, y },
    };
    savePosition(FOLDER_POSITIONS_KEY, categoryId, { x, y });
    set({ folderPositions });
  },

  updateDesktopIconPosition: (iconId, x, y) => {
    const desktopIconPositions = {
      ...get().desktopIconPositions,
      [iconId]: { x, y },
    };
    savePosition(DESKTOP_ICON_POSITIONS_KEY, iconId, { x, y });
    set({ desktopIconPositions });
  },

  hydratePositions: () => {
    forgetOldPositions();
    set({
      folderPositions: loadPositions(
        FOLDER_POSITIONS_KEY,
        getDefaultFolderPositions,
      ),
      desktopIconPositions: loadPositions(
        DESKTOP_ICON_POSITIONS_KEY,
        getDefaultDesktopIconPositions,
      ),
    });
  },

  // The dock asks on every move of the pointer.
  setDockVisible: (dockVisible) => {
    if (get().dockVisible !== dockVisible) set({ dockVisible });
  },

  closeAllWindows: () =>
    set({ windows: [], activeWindowId: null, dockVisible: true }),

  openAllApps: () => {
    for (const app of APPS) if (!app.isProject) get().openApp(app.id);
  },

  bringAllToFront: () => {
    const visible = get().windows.filter((w) => !w.isMinimized);
    if (visible.length === 0) return;

    const { topZIndex } = get();
    set((state) => ({
      windows: state.windows.map((w) =>
        w.isMinimized
          ? w
          : { ...w, zIndex: topZIndex + 1 + visible.indexOf(w) },
      ),
      topZIndex: topZIndex + visible.length,
      activeWindowId: visible[visible.length - 1].id,
    }));
  },
}));
