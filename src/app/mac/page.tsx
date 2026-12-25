import { preload } from "react-dom";
import { DESKTOP_ASSETS } from "@/components/mac/config/assets";
import { DESKTOP_PHOTOS } from "@/components/mac/config/photos";
import { MacWorld } from "@/components/mac/MacWorld";

/** What the desktop starts with. Home's laptop fetches it from this page. */
const FIRST_PICTURES = [
  ...Object.values(DESKTOP_ASSETS),
  "/site/headshot.webp",
  DESKTOP_PHOTOS[0].src,
];

export default function MacPage() {
  for (const src of FIRST_PICTURES) preload(src, { as: "image" });
  return <MacWorld />;
}
