"use client";

import type { ComponentType } from "react";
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
  terminal: dynamic(() => import("./TerminalApp").then((m) => m.TerminalApp)),
  code: dynamic(() => import("./code/CodeApp").then((m) => m.CodeApp)),
  calculator: dynamic(() =>
    import("./CalculatorApp").then((m) => m.CalculatorApp),
  ),
  photos: dynamic(() => import("./PhotosApp").then((m) => m.PhotosApp)),
  trash: dynamic(() => import("./TrashApp").then((m) => m.TrashApp)),
};

export function AppContainer({ window }: AppProps) {
  const Content = APP_CONTENT[window.appId];
  return <Content window={window} />;
}
