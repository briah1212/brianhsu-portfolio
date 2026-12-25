import { useClipboardStore } from "@/store/clipboardStore";

type Field = HTMLInputElement | HTMLTextAreaElement;

/** The field the visitor last typed in. That is where the picker pastes. */
let target: Field | null = null;

const isField = (node: EventTarget | undefined): node is Field => {
  // Docket's fields come from another page, so instanceof doesn't know them.
  const { tagName, selectionStart } = (node ?? {}) as Partial<Field>;
  return (
    tagName === "TEXTAREA" || (tagName === "INPUT" && selectionStart !== null)
  );
};

export function setPasteTarget(field: Field): void {
  target = field;
}

export function focusPasteTarget(): void {
  if (target?.isConnected) target.focus({ preventScroll: true });
}

/** Puts text where the caret is, as if it had been typed. */
export function pasteIntoTarget(text: string): void {
  if (!target?.isConnected) return;
  const { value, selectionStart, selectionEnd } = target;
  const start = selectionStart ?? value.length;
  target.setRangeText(text, start, selectionEnd ?? start, "end");
  target.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  target.focus({ preventScroll: true });
}

function getSelectedText(field: EventTarget | undefined, page: Document) {
  if (isField(field)) {
    const { value, selectionStart, selectionEnd } = field;
    const selected = value.slice(selectionStart ?? 0, selectionEnd ?? 0);
    if (selected) return selected;
  }
  return String(page.getSelection() ?? "");
}

/**
 * Makes a page part of the Mac's clipboard: what is copied in it is added, the
 * field typed in is remembered, and the shortcut opens the picker. Returns
 * what undoes it.
 */
export function watchClipboard(page: Document): () => void {
  const { add, open } = useClipboardStore.getState();
  const onCopy = (event: Event) => {
    const text = getSelectedText(event.composedPath()[0], page).trim();
    if (text) add(text);
  };
  const onFocus = (event: Event) => {
    const [field] = event.composedPath();
    if (isField(field)) setPasteTarget(field);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const isShortcut =
      (event.metaKey || event.ctrlKey) &&
      event.shiftKey &&
      event.key.toLowerCase() === "v";
    if (!isShortcut) return;
    event.preventDefault();
    open();
  };

  page.addEventListener("copy", onCopy);
  page.addEventListener("cut", onCopy);
  page.addEventListener("focusin", onFocus);
  page.addEventListener("keydown", onKeyDown);
  return () => {
    page.removeEventListener("copy", onCopy);
    page.removeEventListener("cut", onCopy);
    page.removeEventListener("focusin", onFocus);
    page.removeEventListener("keydown", onKeyDown);
  };
}
