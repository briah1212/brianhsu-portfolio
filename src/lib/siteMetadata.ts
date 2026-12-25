import type { Metadata } from "next";
import { PROFILE } from "@/content/profile";
import { PROJECTS_INTRO } from "@/content/projects";

export const SITE_URL = "https://brianhsu.info";

/**
 * Page info both root layouts start from. The website and the Mac each have
 * their own root layout, so there is no shared one to put this in.
 */
export const BASE_METADATA = {
  metadataBase: new URL(SITE_URL),
  title: { default: PROFILE.name, template: `%s - ${PROFILE.name}` },
  description: `${PROFILE.role} in ${PROFILE.location}. ${PROJECTS_INTRO}`,
} satisfies Metadata;

interface PageInfo {
  path: string;
  title?: string;
  description?: string;
  /** 1200x630, made by scripts/share-images.mjs. */
  shareImage?: { src: string; alt: string };
}

/** What a page says about itself to search engines and in link previews. */
export function pageMetadata({
  path,
  title,
  description = BASE_METADATA.description,
  shareImage = {
    src: "/site/share.jpg",
    alt: `${PROFILE.name}, ${PROFILE.role.toLowerCase()} in ${PROFILE.location}`,
  },
}: PageInfo): Metadata {
  const fullTitle = title ? `${title} - ${PROFILE.name}` : PROFILE.name;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: PROFILE.name,
      url: path,
      title: title ?? PROFILE.name,
      description,
      images: {
        url: shareImage.src,
        width: 1200,
        height: 630,
        alt: shareImage.alt,
      },
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Where a project's share image is. The content test checks it exists. */
export const getShareImage = (slug: string) => `/projects/${slug}/share.jpg`;
