import { MenuModal } from "./MenuModal";

const SHORTCUTS = [
  { keys: "⌘ ⇧ V", description: "Clipboard history" },
  { keys: "⌘ W", description: "Close active window" },
  { keys: "⌘ M", description: "Minimize active window" },
  { keys: "⌘ 1-5", description: "Focus window by position" },
  { keys: "Click dock icon", description: "Open or focus an app" },
  { keys: "Drag title bar", description: "Move window" },
  { keys: "Drag edges / corners", description: "Resize window" },
  { keys: "Green button", description: "Maximize / restore window" },
  {
    keys: "Bottom of screen",
    description: "Show Dock while a window is maximized",
  },
];

export function ShortcutsModal(props: { open: boolean; onClose: () => void }) {
  return (
    <MenuModal {...props} title="Keyboard Shortcuts" closeLabel="Done">
      <ul className="menu-modal-list">
        {SHORTCUTS.map((item) => (
          <li key={item.keys} className="menu-modal-row">
            <kbd className="menu-modal-kbd">{item.keys}</kbd>
            <span>{item.description}</span>
          </li>
        ))}
      </ul>
    </MenuModal>
  );
}
