import type { MetadataRoute } from "next";
import { PROJECTS } from "@/content/projects";
import { SITE_URL } from "@/lib/siteMetadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects",
    ...PROJECTS.map(({ slug }) => `/projects/${slug}`),
    "/about",
    "/contact",
    "/mac",
  ];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
