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
    title: "The Roman Forum",
    src: "/photos/roman-forum.webp",
    fit: "cover",
    position: "50% 40%",
    background: "#1b1b1f",
  },
  {
    title: "On a panel at the IFSA Edu Forum in Prague, 2025",
    src: "/photos/prague-panel.webp",
    fit: "cover",
    position: "50% 8%",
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
    title: "Graduation in Ann Arbor, 2026",
    src: "/photos/graduation.webp",
    fit: "cover",
    position: "50% 45%",
    background: "#1b1b1f",
  },
  {
    title: "Lyft, summer 2024",
    src: "/photos/lyft.webp",
    fit: "cover",
    position: "50% 22%",
    background: "#1b1b1f",
  },
  {
    title: "Inside a server at Memorial Sloan Kettering, summer 2025",
    src: "/photos/server.webp",
    fit: "cover",
    position: "50% 50%",
    background: "#1b1b1f",
  },
  {
    title: "Presenting the HPC dashboard at Memorial Sloan Kettering",
    src: "/photos/hpc-talk.webp",
    fit: "cover",
    position: "60% 50%",
    background: "#1b1b1f",
  },
  {
    title: "Headshot",
    src: "/site/headshot.webp",
    fit: "cover",
    position: "50% 35%",
    background: "#e6e5ee",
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
];

export const DESKTOP_PHOTOS = PHOTOS.slice(0, 4);
