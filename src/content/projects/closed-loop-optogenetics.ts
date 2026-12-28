import type { Project } from "./types";

export const optogenetics: Project = {
  slug: "closed-loop-optogenetics",
  title: "Closed-loop optogenetics",
  type: "research",
  year: "2023-24",
  summary:
    "A camera and a small computer that watch for a paw movement and answer it with light.",
  tags: ["Jetson Nano", "DeepLabCut-Live", "Python"],
  facts: {
    role: "Undergraduate researcher",
    when: "2023 to 2024",
    with: "Leventhal Lab, University of Michigan",
    builtWith: "Jetson Nano, DeepLabCut-Live",
  },
  sections: [
    {
      title: "What it was",
      body: "Optogenetics uses light to switch certain brain cells on or off. If the light runs on a timer, it ignores what the animal is doing. The idea was to let the animal's own paw movement set it off.",
    },
    {
      title: "What I did",
      body: "I set up DeepLabCut-Live on a Jetson Nano, set the camera to capture the digits of the paw, and trained a pose model with transfer learning. Then I worked on the delay. The camera takes a frame every 6.25 ms (160 a second), and the goal was to finish the whole loop in 10 ms.",
    },
    {
      title: "How it turned out",
      body: "I learned a lot about running a pose model on something as small as a Jetson Nano, where every step between the camera and the light adds to the delay. I also learned how to use DeepLabCut-Live, and what it's like to work with a lab and build tools for its experiments. After this I tracked the whole body in 3D for the same lab.",
    },
  ],
  cover: {
    src: "/projects/closed-loop-optogenetics/cover.webp",
    alt: "A loop from a camera, to a small computer, to a light and back",
  },
};
