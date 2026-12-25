"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  Folder,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  TRASH,
  type TrashFile,
  type TrashFolder,
  type TrashItem,
} from "@/components/mac/config/trash";

const ICONS: Record<TrashItem["type"], React.ReactNode> = {
  folder: <Folder size={16} className="text-blue-400" />,
  image: <FileImage size={16} className="text-purple-400" />,
  code: <FileCode size={16} className="text-green-400" />,
  archive: <FileArchive size={16} className="text-orange-400" />,
  text: <FileText size={16} className="text-gray-400" />,
};

const isFolder = (item: TrashItem): item is TrashFolder =>
  item.type === "folder" || item.type === "archive";

/** The file itself: a picture with where it is from, or its text. */
function FileView({ file }: { file: TrashFile }) {
  if (file.type !== "image") {
    return (
      <pre className="min-h-0 flex-1 overflow-auto rounded-lg bg-foreground/5 p-3 font-mono text-[11.5px]/[1.6] whitespace-pre-wrap text-foreground/80 select-text">
        {file.text}
      </pre>
    );
  }
  return (
    <>
      <div
        className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg ${
          // The comics are black lines on white paper.
          file.credit ? "bg-white" : "bg-foreground/5"
        }`}
      >
        <img
          src={file.src}
          alt={file.alt}
          draggable={false}
          className="max-h-full max-w-full object-contain"
        />
      </div>
      {file.credit && (
        <a
          href={file.credit.href}
          target="_blank"
          rel="noreferrer"
          className="mt-2 text-[11px]/4 text-foreground/60 underline"
        >
          {file.credit.label}
        </a>
      )}
    </>
  );
}

export function TrashApp() {
  const [folder, setFolder] = useState<TrashFolder | null>(null);
  const [selected, setSelected] = useState<TrashFile | null>(null);
  const [dialog, setDialog] = useState<"ask" | "kidding" | null>(null);

  const items: readonly TrashItem[] = folder?.children ?? TRASH;

  const open = (item: TrashItem) => {
    if (isFolder(item)) {
      setFolder(item);
      setSelected(null);
    } else {
      setSelected(item);
    }
  };

  return (
    <div className="app-content flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-foreground/10 bg-background/95 px-4 py-2.5">
        <div className="flex items-center gap-2">
          {folder && (
            <button
              type="button"
              onClick={() => {
                setFolder(null);
                setSelected(null);
              }}
              className="flex items-center gap-1 text-xs text-foreground/60 transition-colors hover:text-foreground/90"
            >
              <ChevronLeft size={14} aria-hidden />
              Back
            </button>
          )}
          <h2 className="text-sm font-medium text-foreground/70">
            {folder ? folder.name : "Trash"}
          </h2>
          <span className="text-xs text-foreground/40">
            {items.length} items
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDialog("ask")}
          className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-400/10 hover:text-red-300"
        >
          <Trash2 size={14} aria-hidden />
          Empty Trash
        </button>
      </div>

      <div className="flex min-h-0 flex-1">
        <ul className="min-w-0 flex-1 divide-y divide-foreground/5 overflow-y-auto">
          {items.map((item, index) => (
            <motion.li
              key={item.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <button
                type="button"
                onClick={() => open(item)}
                aria-pressed={isFolder(item) ? undefined : item === selected}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  item === selected ? "bg-blue-500/20" : "hover:bg-foreground/5"
                }`}
              >
                {ICONS[item.type]}
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/80">
                  {item.name}
                </span>
                {!selected && (
                  <>
                    <span className="shrink-0 text-xs text-foreground/40 tabular-nums">
                      {item.size}
                    </span>
                    <span className="w-28 shrink-0 text-xs text-foreground/40">
                      {item.date}
                    </span>
                  </>
                )}
                <ChevronRight
                  size={14}
                  aria-hidden
                  className={`shrink-0 text-foreground/30 ${isFolder(item) ? "" : "invisible"}`}
                />
              </button>
            </motion.li>
          ))}
        </ul>

        {selected && (
          <motion.section
            key={selected.name}
            aria-label={selected.name}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="flex w-[56%] shrink-0 flex-col border-l border-foreground/10 bg-background/50 p-4"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground/80">
                  {selected.name}
                </p>
                <p className="text-xs text-foreground/50">
                  {selected.size}, {selected.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="text-foreground/40 transition-colors hover:text-foreground/70"
              >
                <X size={14} aria-hidden />
              </button>
            </div>
            <FileView file={selected} />
          </motion.section>
        )}
      </div>

      {/* Empty trash confirmation modal */}
      <AnimatePresence>
        {dialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setDialog(null)}
          >
            <motion.div
              role="dialog"
              aria-label="Empty Trash?"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background border border-foreground/20 rounded-lg p-6 max-w-sm mx-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3 mb-4">
                <Trash2 size={20} className="text-red-400 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground/90 mb-1">
                    {dialog === "ask" ? "Empty Trash?" : "Just kidding!"}
                  </h3>
                  <p className="text-xs text-foreground/60 leading-relaxed">
                    {dialog === "ask"
                      ? `Are you sure you want to permanently delete all ${TRASH.length} items? This includes cursed selfies, embarrassing code, and whatever else you've been hiding in here...`
                      : "These easter eggs are staying forever."}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setDialog(null)}
                  className="px-4 py-2 text-xs font-medium text-foreground/60 hover:text-foreground/90 rounded transition-colors"
                >
                  {dialog === "ask" ? "Cancel" : "OK"}
                </button>
                {dialog === "ask" && (
                  <button
                    type="button"
                    onClick={() => setDialog("kidding")}
                    className="px-4 py-2 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                  >
                    Empty Trash
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
