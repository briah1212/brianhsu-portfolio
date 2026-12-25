"use client";

import { useCallback, useState } from "react";
import {
  Bell,
  ChevronRight,
  Files,
  GitBranch,
  Moon,
  RefreshCw,
  Search,
  SquareTerminal,
  Sun,
  X,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useWindowStore } from "@/store/windowStore";
import { ALL_FILES, getFile, PROJECT_NAME } from "./codeFiles";
import {
  isChanged,
  isDirty,
  useCodeStore,
  type SidebarView,
} from "./codeStore";
import { CodeTerminal } from "./CodeTerminal";
import { Editor, type CursorPosition } from "./Editor";
import { ExplorerView } from "./ExplorerView";
import { FileIcon } from "./FileIcon";
import { LANGUAGE_LABELS } from "./highlight";
import { SearchView } from "./SearchView";
import { SourceControlView } from "./SourceControlView";

export function CodeApp() {
  const openTabs = useCodeStore((s) => s.openTabs);
  const activePath = useCodeStore((s) => s.activePath);
  const buffers = useCodeStore((s) => s.buffers);
  const sidebarView = useCodeStore((s) => s.sidebarView);
  const sidebarVisible = useCodeStore((s) => s.sidebarVisible);
  const panelVisible = useCodeStore((s) => s.panelVisible);
  const changeCount = useCodeStore(
    (s) => ALL_FILES.filter((file) => isChanged(s, file.path)).length,
  );
  const activeDirty = useCodeStore((s) =>
    s.activePath ? isDirty(s, s.activePath) : false
  );
  const dirtyTabs = useCodeStore(
    useShallow((s) => s.openTabs.filter((tab) => isDirty(s, tab))),
  );

  const setActivePath = useCodeStore((s) => s.setActivePath);
  const closeTab = useCodeStore((s) => s.closeTab);
  const editFile = useCodeStore((s) => s.editFile);
  const saveFile = useCodeStore((s) => s.saveFile);
  const selectSidebarView = useCodeStore((s) => s.selectSidebarView);
  const toggleSidebar = useCodeStore((s) => s.toggleSidebar);
  const togglePanel = useCodeStore((s) => s.togglePanel);

  const theme = useWindowStore((s) => s.theme);
  const toggleTheme = useWindowStore((s) => s.toggleTheme);

  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, col: 1 });

  const activeFile = activePath ? getFile(activePath) : undefined;

  const handleShortcuts = useCallback(
    (event: React.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();
      if (key === "b") {
        event.preventDefault();
        toggleSidebar();
      } else if (key === "j" || event.key === "`") {
        event.preventDefault();
        togglePanel();
      } else if (key === "s") {
        // Swallow saves that bubble past the editor so the browser
        // save dialog never appears while the IDE has focus
        event.preventDefault();
        if (activePath) saveFile(activePath);
      }
    },
    [toggleSidebar, togglePanel, saveFile, activePath]
  );

  const activityItems: {
    view: SidebarView;
    label: string;
    Icon: typeof Files;
    badge?: number;
  }[] = [
    { view: "explorer", label: "Explorer", Icon: Files },
    { view: "search", label: "Search", Icon: Search },
    { view: "scm", label: "Source Control", Icon: GitBranch, badge: changeCount },
  ];

  return (
    <div className="code-app" onKeyDown={handleShortcuts}>
      <div className="code-main">
        <div className="code-activity" role="toolbar" aria-label="Activity Bar">
          {activityItems.map(({ view, label, Icon, badge }) => (
            <button
              key={view}
              className={`code-activity-btn ${
                sidebarVisible && sidebarView === view
                  ? "code-activity-btn-active"
                  : ""
              }`}
              onClick={() => selectSidebarView(view)}
              title={label}
              aria-label={label}
            >
              <Icon size={20} aria-hidden />
              {badge ? <span className="code-activity-badge">{badge}</span> : null}
            </button>
          ))}
          <button
            className={`code-activity-btn ${
              panelVisible ? "code-activity-btn-active" : ""
            }`}
            onClick={togglePanel}
            title="Terminal (⌘J)"
            aria-label="Toggle Terminal"
          >
            <SquareTerminal size={20} aria-hidden />
          </button>
          <div className="code-activity-spacer" />
          <button
            className="code-activity-btn"
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun size={20} aria-hidden />
            ) : (
              <Moon size={20} aria-hidden />
            )}
          </button>
        </div>

        {sidebarVisible && (
          <div className="code-sidebar">
            {sidebarView === "explorer" && <ExplorerView />}
            {sidebarView === "search" && <SearchView />}
            {sidebarView === "scm" && <SourceControlView />}
          </div>
        )}

        <div className="code-editor-col">
          {openTabs.length > 0 && (
            <div className="code-tabs" role="tablist">
              {openTabs.map((tab) => {
                const file = getFile(tab);
                if (!file) return null;
                const dirty = dirtyTabs.includes(tab);
                return (
                  <div
                    key={tab}
                    className={`code-tab ${
                      activePath === tab ? "code-tab-active" : ""
                    }`}
                    role="tab"
                    aria-selected={activePath === tab}
                  >
                    <button
                      className="code-tab-open"
                      onClick={() => setActivePath(tab)}
                    >
                      <FileIcon language={file.language} />
                      <span>{file.name}</span>
                    </button>
                    <button
                      className={`code-tab-close ${
                        dirty ? "code-tab-close-dirty" : ""
                      }`}
                      onClick={() => closeTab(tab)}
                      aria-label={`Close ${file.name}`}
                    >
                      <span className="code-tab-dot" aria-hidden />
                      <X size={13} className="code-tab-x" aria-hidden />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeFile ? (
            <>
              <div className="code-breadcrumbs" aria-label="Breadcrumbs">
                <span>{PROJECT_NAME}</span>
                {activeFile.path.split("/").map((segment, i, parts) => (
                  <span key={i} className="code-breadcrumb-seg">
                    <ChevronRight size={11} aria-hidden />
                    {i === parts.length - 1 ? (
                      <span className="code-breadcrumb-file">
                        <FileIcon language={activeFile.language} />
                        {segment}
                      </span>
                    ) : (
                      segment
                    )}
                  </span>
                ))}
              </div>
              <Editor
                key={activeFile.path}
                path={activeFile.path}
                language={activeFile.language}
                value={buffers[activeFile.path] ?? activeFile.content}
                onChange={(content) => editFile(activeFile.path, content)}
                onSave={() => saveFile(activeFile.path)}
                onCursorChange={setCursor}
              />
            </>
          ) : (
            <div className="code-empty">
              <p className="code-empty-logo">bh code</p>
              <dl className="code-empty-hints">
                <dt>Open a file</dt>
                <dd>Explorer sidebar</dd>
                <dt>Save</dt>
                <dd>⌘S</dd>
                <dt>Toggle sidebar</dt>
                <dd>⌘B</dd>
                <dt>Toggle terminal</dt>
                <dd>⌘J</dd>
              </dl>
            </div>
          )}

          <div style={{ display: panelVisible ? undefined : "none" }}>
            <CodeTerminal />
          </div>
        </div>
      </div>

      <div className="code-status" role="status">
        <span className="code-status-item">
          <GitBranch size={11} aria-hidden /> main
        </span>
        <span className="code-status-item">
          <RefreshCw size={11} aria-hidden /> 0↓ {changeCount}↑
        </span>
        <span className="code-status-spacer" />
        {activeFile && (
          <>
            <span className="code-status-item">
              Ln {cursor.line}, Col {cursor.col}
            </span>
            <span className="code-status-item">Spaces: 2</span>
            <span className="code-status-item">UTF-8</span>
            <span className="code-status-item">
              {LANGUAGE_LABELS[activeFile.language]}
              {activeDirty ? " ●" : ""}
            </span>
          </>
        )}
        <span className="code-status-item">
          <Bell size={11} aria-hidden />
        </span>
      </div>
    </div>
  );
}
