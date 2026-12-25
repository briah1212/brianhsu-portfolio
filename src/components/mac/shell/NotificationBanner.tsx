"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { getAppConfig } from "@/components/mac/config/apps";
import { useNotificationStore } from "@/store/notificationStore";
import { useWindowStore } from "@/store/windowStore";

/** One notification at a time, under the menu bar on the right. */
export function NotificationBanner() {
  const notification = useNotificationStore((s) => s.current);
  const dismiss = useNotificationStore((s) => s.dismiss);
  const openApp = useWindowStore((s) => s.openApp);

  return (
    <div
      role="status"
      className="absolute top-10 right-3 z-[9997] w-[min(344px,calc(100%-24px))]"
    >
      {notification && (
        <motion.div
          key={notification.id}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            onClick={() => {
              dismiss();
              openApp(notification.appId);
            }}
            className="notification flex w-full items-center gap-2.5 rounded-[18px] pt-[11px] pr-[34px] pb-3 pl-[11px] text-left"
          >
            <img
              src={getAppConfig(notification.appId)?.icon}
              alt=""
              className="size-10.5 flex-none object-contain"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px]/[18px] font-semibold">
                {notification.title}
              </span>
              <span className="block text-xs/4">{notification.body}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => dismiss()}
            aria-label="Dismiss"
            className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full text-(--menu-bar-fg-muted) hover:bg-(--menu-bar-hover)"
          >
            <X size={12} strokeWidth={2.8} aria-hidden />
          </button>
        </motion.div>
      )}
    </div>
  );
}
