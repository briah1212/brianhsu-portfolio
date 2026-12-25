import type { Project } from "./types";

export const ratPose: Project = {
  slug: "3d-rat-pose",
  title: "3D pose of a reaching rat",
  type: "research",
  year: "2024",
  summary:
    "A pipeline that turns three camera views of a rat into one 3D skeleton, to compare its movement with dopamine.",
  tags: ["DeepLabCut", "Anipose", "Keypoint-MoSeq", "Python"],
  facts: {
    role: "Undergraduate researcher",
    when: "May to Aug 2024",
    with: "Leventhal Lab, University of Michigan",
    builtWith: "DeepLabCut, Anipose, Keypoint-MoSeq, Python",
  },
  sections: [
    {
      title: "What it was",
      body: "The Leventhal Lab films rats reaching for a food pellet to study how dopamine affects skilled movement. To compare the two, the lab needs the movement in 3D for every frame, split into pieces with names.",
    },
    {
      title: "What I did",
      body: "I set up the steps from three cameras to a 3D skeleton to short pieces of behavior called syllables. A lot of the work was calibration. I took apart Anipose's calibration function to get the board points out, then plotted them to check that a flat board came out flat.",
    },
    {
      title: "How it turned out",
      body: "We rebuilt the movement in 3D, and I presented it as a poster in August 2024. The final objective was to match the syllables to the dopamine signal and see how they correlate. That could tie back to Parkinson's, where losing dopamine makes movements like reaching harder.",
    },
  ],
  cover: {
    src: "/projects/3d-rat-pose/cover.webp",
    alt: "A rat with tracked points in two camera views, leading to a 3D skeleton",
  },
  mac: { id: "rat", folder: "research", name: "3D Rat Tracking" },
};
