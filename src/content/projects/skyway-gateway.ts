import type { Project } from "./types";

export const skywayGateway: Project = {
  slug: "skyway-gateway",
  title: "Testing the NVIDIA Skyway",
  type: "systems",
  year: "2026",
  summary:
    "Benchmarking a gateway that connects a supercomputer's fast network to its storage.",
  tags: ["InfiniBand", "iPerf", "fio", "Grafana"],
  facts: {
    role: "HPC fellow, team of three",
    when: "Summer 2026",
    with: "Los Alamos National Laboratory",
    builtWith: "NVIDIA Skyway, UFM, iPerf, fio, GPCNeT, Grafana",
  },
  sections: [
    {
      title: "What it was",
      body: "Supercomputers use InfiniBand between their nodes because it's super fast, but the storage is often on Ethernet. The NVIDIA Skyway is a gateway that sits between the two. We had one summer to find out how well it works, on the cluster we had just built.",
    },
    {
      title: "What I did",
      body: "I worked on the speed tests and the tuning, the file and partition tests, and the Grafana dashboards. We used iPerf for raw speed, fio for reading files, and a modified version of GPCNeT to see what happens when the network is busy.",
    },
    {
      title: "How it turned out",
      body: "After tuning, one sender went from 123 to 170 Gb/s, and several at once went from 144 to 188. InfiniBand on its own gets 197. That makes the Skyway a real option for connecting the two networks without a farm of extra servers in between. We wrote a paper and a poster about it, and I got to go to SC26, the supercomputing conference.",
    },
  ],
  cover: {
    src: "/projects/skyway-gateway/cover.webp",
    alt: "InfiniBand on one side, Ethernet on the other, and the Skyway between them",
  },
};
