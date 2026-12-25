import Link from "next/link";
import { Laptop } from "lucide-react";
import { PHONE_MESSAGE } from "@/lib/phone";

/** All a phone gets of the Mac. The CSS decides what counts as one. */
export function PhoneMessage() {
  return (
    <main className="fixed inset-0 hidden flex-col items-center justify-center gap-3 bg-[#0a0a0f] p-6 text-center text-[#f5f5f7] phone:flex">
      <Laptop size={40} strokeWidth={1.5} aria-hidden />
      <h1 className="text-xl font-semibold">{PHONE_MESSAGE.title}</h1>
      <p className="max-w-72 text-[15px]/[22px] text-balance text-white/70">
        {PHONE_MESSAGE.body}
      </p>
      <Link
        href="/"
        // Home is another page load, so what this fetches would go unused.
        prefetch={false}
        className="mt-3 flex h-11 items-center rounded-full bg-white px-5 text-[15px] font-medium text-[#1d1d1f]"
      >
        Back to Home
      </Link>
    </main>
  );
}
