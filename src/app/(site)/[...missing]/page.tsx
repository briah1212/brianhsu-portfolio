import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Any address no other page answers. With two root layouts, Next only shows
 * the site's own not-found page from inside one of them.
 */
export default function MissingPage() {
  notFound();
}
