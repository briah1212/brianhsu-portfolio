import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://brianhsu.info"),
  title: { default: "Brian Hsu", template: "%s - Brian Hsu" },
  description:
    "Brian Hsu is a data engineer in New York. Apps he built, research from two labs at Michigan, and class projects.",
};

/** Shared by the website and the Mac. Each brings its own fonts and styles. */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
