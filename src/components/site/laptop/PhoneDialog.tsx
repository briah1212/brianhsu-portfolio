import type { RefObject } from "react";
import { Button } from "@/components/site/Button";
import { Icon } from "@/components/site/Icon";
import { PHONE_MESSAGE } from "@/lib/phone";

/** What the laptop opens on a phone, where the Mac doesn't fit. */
export function PhoneDialog({
  ref,
}: {
  ref: RefObject<HTMLDialogElement | null>;
}) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="phone-dialog-title"
      onClick={({ target, currentTarget }) => {
        // The dialog's own box is all covered, so this is the backdrop.
        if (target === currentTarget) currentTarget.close();
      }}
      className="m-auto w-[min(340px,calc(100vw-40px))] rounded-panel border-2 border-navy bg-white text-navy shadow-panel backdrop:bg-night/60 open:animate-pop"
    >
      <form
        method="dialog"
        className="flex flex-col items-center gap-4 px-6 pb-7 pt-8 text-center"
      >
        <Icon name="laptop" size={44} strokeWidth={1.8} />
        <h2 id="phone-dialog-title" className="text-[26px] leading-tight">
          {PHONE_MESSAGE.title}
        </h2>
        <p>{PHONE_MESSAGE.body}</p>
        <Button type="submit" icon={null}>
          Got it
        </Button>
      </form>
    </dialog>
  );
}
