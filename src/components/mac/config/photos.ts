/** The pictures in the Photos app. The first four also take turns on the desktop. */
export interface Photo {
  title: string;
  src: string;
  /** How it fills a small frame. */
  fit: "cover" | "contain";
  position: string;
  background: string;
}

export const PHOTOS: readonly Photo[] = [
  {
    title: "Presenting my research poster",
    src: "/projects/3d-rat-pose/l_photo.webp",
    fit: "cover",
    position: "50% 30%",
    background: "#1b1b1f",
  },
  {
    title: "The desk garden",
    src: "/mac/desk-garden.webp",
    fit: "cover",
    position: "50% 42%",
    background: "#cfe3ee",
  },
  {
    title: "Reaching for a pellet, three cameras",
    src: "/projects/3d-rat-pose/l_faces.webp",
    fit: "cover",
    position: "50% 62%",
    background: "#1b1b1f",
  },
  {
    title: "Where the signal varies less with age",
    src: "/projects/neural-variability/p_cross.webp",
    fit: "cover",
    position: "50% 50%",
    background: "#000000",
  },
  {
    title: "A rat as a 3D skeleton",
    src: "/projects/3d-rat-pose/l_skel.webp",
    fit: "contain",
    position: "50% 50%",
    background: "#ffffff",
  },
  {
    title: "Headshot",
    src: "/site/headshot.webp",
    fit: "cover",
    position: "50% 35%",
    background: "#e6e5ee",
  },
];

export const DESKTOP_PHOTOS = PHOTOS.slice(0, 4);
