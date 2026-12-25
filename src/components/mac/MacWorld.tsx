"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ChatButton } from "@/components/mac/chat/ChatButton";
import { Desktop } from "@/components/mac/shell/Desktop";
import { PhoneMessage } from "@/components/mac/shell/PhoneMessage";

// The chatbot needs API keys, which only production has.
const SHOW_CHATBOT = process.env.NODE_ENV === "production";

export function MacWorld() {
  const [desktopLoaded, setDesktopLoaded] = useState(false);

  useEffect(() => {
    const onLoaded = () => setDesktopLoaded(true);
    window.addEventListener("desktopLoaded", onLoaded);
    return () => window.removeEventListener("desktopLoaded", onLoaded);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-screen w-screen overflow-hidden phone:hidden">
        <Desktop />
        {SHOW_CHATBOT && desktopLoaded && <ChatButton />}
      </div>
      <PhoneMessage />
    </MotionConfig>
  );
}
