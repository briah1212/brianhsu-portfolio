import { Undo2 } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { ALL_FILES, getFile } from "./codeFiles";
import { isChanged, useCodeStore } from "./codeStore";
import { FileIcon } from "./FileIcon";

export function SourceControlView() {
  const changedPaths = useCodeStore(
    useShallow((s) =>
      ALL_FILES.map((file) => file.path).filter((path) => isChanged(s, path)),
    ),
  );
  const openFile = useCodeStore((s) => s.openFile);
  const revertFile = useCodeStore((s) => s.revertFile);

  return (
    <div className="code-sidebar-body">
      <p className="code-sidebar-heading">Source Control</p>
      {changedPaths.length === 0 ? (
        <p className="code-sidebar-empty">
          No changes. Edit a file and save it, then it shows up here.
        </p>
      ) : (
        <div className="code-tree">
          {changedPaths.map((path) => {
            const file = getFile(path);
            if (!file) return null;
            return (
              <div key={path} className="code-scm-row">
                <button
                  className="code-tree-row code-scm-file"
                  onClick={() => openFile(path)}
                >
                  <FileIcon language={file.language} />
                  <span className="code-tree-label">{file.name}</span>
                </button>
                <span className="code-scm-badge" aria-label="modified">
                  M
                </span>
                <button
                  className="code-scm-discard"
                  onClick={() => revertFile(path)}
                  title="Discard changes"
                  aria-label={`Discard changes in ${file.name}`}
                >
                  <Undo2 size={12} aria-hidden />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
