"use client";

import { memo, type ComponentType } from "react";
import dynamic from "next/dynamic";
import type { AppId, WindowState } from "@/types";
import { AboutApp } from "./AboutApp";
import { HomeApp } from "./HomeApp";

interface AppProps {
  window: WindowState;
}

/** Home and About are there from the start. The rest load the first time they
 * are opened. */
const APP_CONTENT: Record<AppId, ComponentType<AppProps>> = {
  home: HomeApp,
  about: AboutApp,
  projects: dynamic(() => import("./FinderApp").then((m) => m.FinderApp)),
  contact: dynamic(() => import("./ContactApp").then((m) => m.ContactApp)),
  terminal: dynamic(() =>
    import("./terminal/TerminalApp").then((m) => m.TerminalApp),
  ),
  code: dynamic(() => import("./code/CodeApp").then((m) => m.CodeApp)),
  calculator: dynamic(() =>
    import("./CalculatorApp").then((m) => m.CalculatorApp),
  ),
  photos: dynamic(() => import("./PhotosApp").then((m) => m.PhotosApp)),
  trash: dynamic(() => import("./TrashApp").then((m) => m.TrashApp)),
  nudge: dynamic(() => import("./nudge/NudgeApp").then((m) => m.NudgeApp)),
  docket: dynamic(() => import("./DocketApp").then((m) => m.DocketApp)),
  textedit: dynamic(() => import("./TextEditApp").then((m) => m.TextEditApp)),
  rat: dynamic(() => import("./viewer/ViewerApp").then((m) => m.ViewerApp)),
  brain: dynamic(() => import("./viewer/ViewerApp").then((m) => m.ViewerApp)),
};

export const AppContainer = memo(function AppContainer({ window }: AppProps) {
  const Content = APP_CONTENT[window.appId];
  return <Content window={window} />;
});
