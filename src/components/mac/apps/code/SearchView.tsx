import { useMemo, useState } from "react";
import { ALL_FILES, type CodeFile } from "./codeFiles";
import { useCodeStore } from "./codeStore";
import { FileIcon } from "./FileIcon";

interface SearchHit {
  file: CodeFile;
  line: number;
  text: string;
}

export function SearchView() {
  const [query, setQuery] = useState("");
  const buffers = useCodeStore((s) => s.buffers);
  const openFile = useCodeStore((s) => s.openFile);

  const hits = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];
    const results: SearchHit[] = [];
    for (const file of ALL_FILES) {
      const content = buffers[file.path] ?? file.content;
      content.split("\n").forEach((text, index) => {
        if (text.toLowerCase().includes(needle)) {
          results.push({ file, line: index + 1, text: text.trim() });
        }
      });
    }
    return results.slice(0, 50);
  }, [query, buffers]);

  const grouped = useMemo(() => {
    const byFile = new Map<string, SearchHit[]>();
    for (const hit of hits) {
      const list = byFile.get(hit.file.path) ?? [];
      list.push(hit);
      byFile.set(hit.file.path, list);
    }
    return byFile;
  }, [hits]);

  return (
    <div className="code-sidebar-body">
      <p className="code-sidebar-heading">Search</p>
      <input
        className="code-search-input"
        placeholder="Search brian-hsu"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        spellCheck={false}
        aria-label="Search files"
      />
      {query.trim().length >= 2 && (
        <p className="code-search-count">
          {hits.length === 0
            ? "No results found."
            : `${hits.length} result${hits.length === 1 ? "" : "s"} in ${grouped.size} file${grouped.size === 1 ? "" : "s"}`}
        </p>
      )}
      <div className="code-search-results">
        {[...grouped.entries()].map(([path, fileHits]) => (
          <div key={path}>
            <div className="code-search-file">
              <FileIcon language={fileHits[0].file.language} />
              <span className="code-tree-label">{fileHits[0].file.name}</span>
              <span className="code-search-badge">{fileHits.length}</span>
            </div>
            {fileHits.map((hit, i) => (
              <button
                key={`${hit.line}-${i}`}
                className="code-search-hit"
                onClick={() => openFile(hit.file.path, hit.line)}
                title={`${path}:${hit.line}`}
              >
                {hit.text || " "}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
