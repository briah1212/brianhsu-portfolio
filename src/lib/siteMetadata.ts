import type { Metadata } from "next";

const DESCRIPTION =
  "Data engineer in New York. Apps I built, research from two labs at Michigan, and class projects.";

/**
 * Page info both root layouts start from. The website and the Mac each have
 * their own root layout, so there is no shared one to put this in.
 */
export const BASE_METADATA = {
  metadataBase: new URL("https://brianhsu.info"),
  title: { default: "Brian Hsu", template: "%s - Brian Hsu" },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Brian Hsu",
    title: "Brian Hsu",
    description: DESCRIPTION,
  },
} satisfies Metadata;
