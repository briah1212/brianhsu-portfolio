import { ChevronDown, ChevronRight, Folder, FolderOpen } from "lucide-react";
import { CODE_PROJECT, PROJECT_NAME, type CodeNode } from "./codeFiles";
import { isDirty, useCodeStore } from "./codeStore";
import { FileIcon } from "./FileIcon";

interface ExplorerNodeProps {
  node: CodeNode;
  depth: number;
}

function ExplorerNode({ node, depth }: ExplorerNodeProps) {
  const expanded = useCodeStore((s) => s.expandedFolders[node.path]);
  const activePath = useCodeStore((s) => s.activePath);
  const dirty = useCodeStore((s) =>
    node.type === "file" ? isDirty(s, node.path) : false,
  );
  const toggleFolder = useCodeStore((s) => s.toggleFolder);
  const openFile = useCodeStore((s) => s.openFile);

  const indent = { paddingLeft: 10 + depth * 14 };

  if (node.type === "folder") {
    return (
      <>
        <button
          className="code-tree-row"
          style={indent}
          onClick={() => toggleFolder(node.path)}
          aria-expanded={expanded}
        >
          {expanded ? (
            <ChevronDown size={13} className="code-tree-chevron" aria-hidden />
          ) : (
            <ChevronRight size={13} className="code-tree-chevron" aria-hidden />
          )}
          {expanded ? (
            <FolderOpen size={14} className="code-tree-folder" aria-hidden />
          ) : (
            <Folder size={14} className="code-tree-folder" aria-hidden />
          )}
          <span className="code-tree-label">{node.name}</span>
        </button>
        {expanded &&
          node.children.map((child) => (
            <ExplorerNode key={child.path} node={child} depth={depth + 1} />
          ))}
      </>
    );
  }

  return (
    <button
      className={`code-tree-row ${
        activePath === node.path ? "code-tree-row-active" : ""
      }`}
      style={indent}
      onClick={() => openFile(node.path)}
    >
      <span className="code-tree-chevron-spacer" />
      <FileIcon language={node.language} />
      <span className="code-tree-label">
        {node.name}
        {dirty && <span className="code-tree-dirty" aria-label="unsaved" />}
      </span>
    </button>
  );
}

export function ExplorerView() {
  return (
    <div className="code-sidebar-body">
      <p className="code-sidebar-heading">Explorer</p>
      <p className="code-sidebar-project">{PROJECT_NAME.toUpperCase()}</p>
      <div className="code-tree" role="tree">
        {CODE_PROJECT.children.map((node) => (
          <ExplorerNode key={node.path} node={node} depth={0} />
        ))}
      </div>
    </div>
  );
}
