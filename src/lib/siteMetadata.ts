import type { Metadata } from "next";
import { PROFILE } from "@/content/profile";
import { PROJECTS_INTRO } from "@/content/projects";

const DESCRIPTION = `${PROFILE.role} in ${PROFILE.location}. ${PROJECTS_INTRO}`;

/**
 * Page info both root layouts start from. The website and the Mac each have
 * their own root layout, so there is no shared one to put this in.
 */
export const BASE_METADATA = {
  metadataBase: new URL("https://brianhsu.info"),
  title: { default: PROFILE.name, template: `%s - ${PROFILE.name}` },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: PROFILE.name,
    title: PROFILE.name,
    description: DESCRIPTION,
  },
} satisfies Metadata;
