import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BASE_METADATA } from "@/lib/siteMetadata";
import "./mac.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  ...BASE_METADATA,
  title: "Mac - Brian Hsu",
  description: "Brian Hsu's desktop. Open the apps and try them.",
};

export default function MacLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
