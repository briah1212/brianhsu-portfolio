"use client";

import { useEffect, useRef, useState } from "react";
import { useWindowStore } from "@/store/windowStore";
import { openProject } from "../openProject";
import { complete, run } from "./commands";
import { HOME } from "./files";

interface Entry {
  input: string;
  output: string;
  cwd: string;
}

const WELCOME: Entry = {
  input: "",
  output:
    "Welcome to bh-terminal v1.3. Type 'help' to explore the virtual filesystem.",
  cwd: HOME,
};

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="shrink-0">
      <span className="text-green-500">brian@portfolio</span>
      <span className="text-neutral-400">:</span>
      <span className="text-blue-400">{cwd}</span>
      <span className="text-neutral-400">$&nbsp;</span>
    </span>
  );
}

export function TerminalApp() {
  const [log, setLog] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState(HOME);
  const [past, setPast] = useState<string[]>([]);
  /** Which past line is showing, while going through them. */
  const [pastIndex, setPastIndex] = useState<number | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);

  const print = (entry: Entry) => setLog((entries) => [...entries, entry]);

  const submit = () => {
    const line = input.trim();
    if (!line) return;
    if (/^clear\b/i.test(line)) {
      setLog([]);
    } else {
      const { openApp, toggleTheme } = useWindowStore.getState();
      const result = run(line, cwd, {
        openApp,
        openFolder: (route) => openApp("projects", { route }),
        openProject,
        toggleTheme,
      });
      print({ input: line, output: result.output, cwd });
      setCwd(result.cwd);
    }
    setPast((lines) => [...lines, line]);
    setPastIndex(null);
    setInput("");
  };

  const showPast = (index: number) => {
    const isPast = index < past.length;
    setPastIndex(isPast ? index : null);
    setInput(isPast ? past[index] : "");
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Tab" && !event.shiftKey && input.trim()) {
      event.preventDefault();
      const options = complete(input, cwd);
      if (options.length === 1) setInput(options[0].line);
      else if (options.length > 1) {
        const output = options.map(({ label }) => label).join("  ");
        print({ input, output, cwd });
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (past.length > 0) {
        showPast(Math.max(0, (pastIndex ?? past.length) - 1));
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (pastIndex !== null) showPast(pastIndex + 1);
    }
  };

  return (
    <div
      className="flex h-full flex-col bg-[#1a1a1a] font-mono text-xs/4 text-green-400"
      onClick={() => {
        // Clicking to select text shouldn't take the selection away.
        if (!String(window.getSelection())) {
          inputRef.current?.focus({ preventScroll: true });
        }
      }}
    >
      <div
        ref={logRef}
        role="log"
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4"
      >
        {log.map((entry, index) => (
          <div key={index}>
            {entry.input && (
              <p className="wrap-anywhere whitespace-pre-wrap">
                <Prompt cwd={entry.cwd} />
                {entry.input}
              </p>
            )}
            <pre className="wrap-anywhere whitespace-pre-wrap text-neutral-300">
              {entry.output}
            </pre>
          </div>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-none items-center border-t border-white/5 px-4 py-2"
      >
        <Prompt cwd={cwd} />
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal command"
          className="min-w-0 flex-1 bg-transparent text-green-400 caret-green-400 outline-none"
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
}
