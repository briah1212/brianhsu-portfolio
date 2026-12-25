import Link from "next/link";
import { useWindowStore } from "@/store/windowStore";

/**
 * The way back to the website, in the corner across from the chat. It wears
 * the laptop people came in through, and slides away with the dock.
 */
export function ExitButton() {
  const isShown = useWindowStore((s) => s.dockVisible);

  return (
    <Link
      href="/"
      // Another page load, so what this fetches would go unused.
      prefetch={false}
      inert={!isShown}
      className={`exit-button ${isShown ? "" : "exit-button-away"}`}
    >
      <img src="/mac/laptop.webp" alt="" width={180} height={144} />
      <span>Back to website</span>
    </Link>
  );
}
