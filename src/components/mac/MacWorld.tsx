"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "framer-motion";
import { ChatButton } from "@/components/mac/chat/ChatButton";
import { Desktop } from "@/components/mac/shell/Desktop";
import { PhoneMessage } from "@/components/mac/shell/PhoneMessage";
import { PHONE_QUERY } from "@/lib/phone";

// The chatbot needs API keys, which only production has.
const SHOW_CHATBOT = process.env.NODE_ENV === "production";

/** A phone never starts the desktop. Once started it stays, so making a
 * window narrow for a moment loses nothing. */
let isStarted = false;
const isDesktopNeeded = () =>
  (isStarted ||= !window.matchMedia(PHONE_QUERY).matches);
const onSizeChange = (check: () => void) => {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", check);
  return () => query.removeEventListener("change", check);
};

export function MacWorld() {
  const hasDesktop = useSyncExternalStore(
    onSizeChange,
    isDesktopNeeded,
    () => true,
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const onLoaded = useCallback(() => setIsLoaded(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-screen w-screen overflow-hidden phone:hidden">
        {hasDesktop && <Desktop onLoaded={onLoaded} />}
        {SHOW_CHATBOT && isLoaded && <ChatButton />}
      </div>
      <PhoneMessage />
    </MotionConfig>
  );
}
