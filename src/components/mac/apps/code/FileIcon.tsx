import { FileCode, FileJson, FileText, Hash } from "lucide-react";
import type { CodeLanguage } from "./codeFiles";

const FILE_ICONS: Record<
  CodeLanguage,
  { Icon: typeof FileText; color: string }
> = {
  json: { Icon: FileJson, color: "#fbbf24" },
  python: { Icon: FileCode, color: "#38bdf8" },
  html: { Icon: FileCode, color: "#fb923c" },
  css: { Icon: Hash, color: "#a78bfa" },
  markdown: { Icon: FileText, color: "#60a5fa" },
  plain: { Icon: FileText, color: "#9ca3af" },
};

export function FileIcon({ language }: { language: CodeLanguage }) {
  const { Icon, color } = FILE_ICONS[language];
  return <Icon size={14} style={{ color }} aria-hidden />;
}
