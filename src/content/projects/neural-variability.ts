import type { Project } from "./types";

export const neuralVariability: Project = {
  slug: "neural-variability",
  title: "Neural variability and aging",
  type: "research",
  year: "2024-26",
  summary:
    "Does a person's brain signal vary less as they get older? We looked at 59 older adults, each scanned twice.",
  tags: ["FSL", "MATLAB", "Bash", "R"],
  facts: {
    role: "Undergraduate researcher",
    when: "May 2024 to May 2026",
    with: "Polk Lab, University of Michigan",
    builtWith: "FSL, MATLAB, Bash, R",
  },
  sections: [
    {
      title: "What it was",
      body: "Studies that compare young and older adults find that brain signal varies less from moment to moment with age. But those groups differ in more than age, so we looked at the same 59 older adults twice, about 3 to 5 years apart.",
    },
    {
      title: "What we did",
      body: "We cleaned the scans and ran the analysis: splitting each scan into components, training a classifier to remove noise like head motion, and measuring how much the signal varies at each point in the brain. We also fixed batch scripts that were skipping participants.",
    },
    {
      title: "How it turned out",
      body: "Variability went down between the two scans, mostly in frontal and parietal areas, which matches the studies across ages. Since these are the same people a few years later, it suggests the drop comes with aging itself, not just from comparing different generations. That gives researchers a better way to follow how a brain ages.",
    },
  ],
  cover: {
    src: "/projects/neural-variability/cover.webp",
    alt: "A noisy brain signal becoming a clean one, above brain maps",
  },
  mac: { id: "brain", folder: "research", name: "Brain Signal and Aging" },
};
