import type { Project } from "./types";

export const nudge: Project = {
  slug: "nudge",
  title: "Nudge",
  type: "apps",
  year: "2026",
  summary:
    "A phone app that tells you when to get off the subway, even with earbuds in and no signal.",
  tags: ["TypeScript", "React Native", "Kotlin", "Swift"],
  facts: {
    role: "I set the requirements and test on real rides. AI coding agents write most of the code.",
    when: "Nov 2026 to now",
    with: "On my own",
    builtWith: "Expo, React Native, MTA data",
  },
  sections: [
    {
      title: "What it was",
      body: "I ride the subway with earbuds in, and I was tired of checking a maps app to see if my stop was next. GPS doesn't work underground and cell service comes and goes. If an alert is late I miss my stop, so when Nudge isn't sure, it goes early.",
    },
    {
      title: "What I did",
      body: "Nudge uses motion, the schedule, GPS, station Wi-Fi and live MTA data to estimate where the train is. I write the requirements, take it on rides and bring back the logs. The hard part was telling a moving train from a stopped one, because the sway barely changes how hard the phone shakes.",
    },
    {
      title: "How it turned out",
      body: 'In 60 simulated rides, none of the "next stop" alerts were late using motion alone, and 1 was late with noisy sensors and held trains. On a logged subway ride it read 65 of 67 two-second windows correctly as moving or stopped. I haven\'t tried it on a real iPhone yet.',
    },
  ],
  cover: {
    src: "/projects/nudge/cover.webp",
    alt: "Subway signals feeding into the Nudge app, then an alert to get ready",
  },
  mac: { id: "nudge", folder: "personal", name: "Nudge" },
};
