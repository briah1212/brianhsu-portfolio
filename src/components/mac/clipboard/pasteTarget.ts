import { useClipboardStore } from "@/store/clipboardStore";
import { useWindowStore } from "@/store/windowStore";

type Field = HTMLInputElement | HTMLTextAreaElement;

/** The field the visitor last typed in. That is where the picker pastes. */
let target: Field | null = null;
/** Picked while there was nowhere to paste. TextEdit is opening for it. */
let waiting = "";

const isField = (node: EventTarget | null | undefined): node is Field => {
  // Docket's fields come from another page, so instanceof doesn't know them.
  const { tagName, selectionStart } = (node ?? {}) as Partial<Field>;
  return (
    tagName === "TEXTAREA" || (tagName === "INPUT" && selectionStart !== null)
  );
};

/** The target, unless its window is closed or minimized. */
function getVisibleTarget(): Field | null {
  // A field in Docket shows if Docket's frame does. A closed page has none.
  const page = target?.ownerDocument.defaultView;
  const shown = page === window ? target : page?.frameElement;
  return shown?.checkVisibility({ visibilityProperty: true }) ? target : null;
}

/** TextEdit calls this when it comes to the front. */
export function setPasteTarget(field: Field): void {
  target = field;
  if (waiting) insert(field, waiting);
  waiting = "";
}

export function focusPasteTarget(): void {
  getVisibleTarget()?.focus({ preventScroll: true });
}

/** Pastes where the visitor was typing, or in TextEdit. */
export function paste(text: string): void {
  const field = getVisibleTarget();
  if (field) {
    insert(field, text);
  } else {
    waiting = text;
    useWindowStore.getState().openApp("textedit");
  }
}

/** Puts text where the caret is, as if it had been typed. */
function insert(target: Field, text: string): void {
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
  // Docket draws itself in a shadow root, which has a selection of its own.
  const root = (field as Node | undefined)?.getRootNode() as
    { getSelection?: () => Selection | null } | undefined;
  return String((root?.getSelection?.() ?? page.getSelection()) || "");
}

/**
 * Makes a page part of the Mac's clipboard: what is copied in it is added, the
 * field typed in is remembered, and the shortcut opens the picker. Returns
 * what undoes it. A page drawn in a shadow root passes it too, because moving
 * from one field to another in there says nothing outside.
 */
export function watchClipboard(
  page: Document,
  root: Document | ShadowRoot = page,
): () => void {
  const { add, open } = useClipboardStore.getState();
  const onCopy = (event: Event) => {
    const text = getSelectedText(event.composedPath()[0], page).trim();
    if (text) add(text);
  };
  const onFocus = ({ target: field }: Event) => {
    if (isField(field)) target = field;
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
  root.addEventListener("focusin", onFocus);
  page.addEventListener("keydown", onKeyDown);
  return () => {
    page.removeEventListener("copy", onCopy);
    page.removeEventListener("cut", onCopy);
    root.removeEventListener("focusin", onFocus);
    page.removeEventListener("keydown", onKeyDown);
  };
}
