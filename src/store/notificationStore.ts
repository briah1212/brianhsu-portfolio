import { create } from "zustand";
import type { AppId } from "@/types";

export interface MacNotification {
  id: string;
  /** The app it comes from. Clicking it opens that app. */
  appId: AppId;
  title: string;
  body: string;
}

interface NotificationStore {
  current: MacNotification | null;
  /** Shows one. The next one takes its place. */
  notify: (notification: MacNotification) => void;
  /** Takes it away. With an id, only if that one is still showing. */
  dismiss: (id?: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  current: null,
  notify: (current) => set({ current }),
  dismiss: (id) =>
    set((state) =>
      id === undefined || state.current?.id === id ? { current: null } : state,
    ),
}));
