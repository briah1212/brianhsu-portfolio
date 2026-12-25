"use client";

import { useEffect, useState } from "react";
import { ChatButton } from "@/components/mac/chat/ChatButton";
import { MobileView } from "@/components/mac/mobile/MobileView";
import { Desktop } from "@/components/mac/shell/Desktop";
import { useWindowStore } from "@/store/windowStore";

// The chatbot needs API keys, which only production has.
const SHOW_CHATBOT = process.env.NODE_ENV === "production";

export function MacWorld() {
  const [desktopLoaded, setDesktopLoaded] = useState(false);
  const theme = useWindowStore((s) => s.theme);

  useEffect(() => {
    const onLoaded = () => setDesktopLoaded(true);
    window.addEventListener("desktopLoaded", onLoaded);
    return () => window.removeEventListener("desktopLoaded", onLoaded);
  }, []);

  return (
    <div className="mac" data-theme={theme}>
      <div className="hidden h-screen w-screen overflow-hidden md:block">
        <Desktop />
      </div>
      <div className="md:hidden">
        <MobileView />
      </div>
      {SHOW_CHATBOT && desktopLoaded && <ChatButton />}
    </div>
  );
}
