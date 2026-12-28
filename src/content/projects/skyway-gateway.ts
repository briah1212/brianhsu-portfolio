import type { Project } from "./types";

export const skywayGateway: Project = {
  slug: "skyway-gateway",
  title: "Testing the NVIDIA Skyway",
  type: "systems",
  year: "2026",
  summary:
    "Benchmarking and tuning a gateway that connects InfiniBand compute nodes to Ethernet storage.",
  tags: ["InfiniBand", "iPerf", "fio", "Grafana"],
  facts: {
    role: "HPC fellow",
    when: "Summer 2026",
    with: "Los Alamos National Laboratory",
    builtWith: "NVIDIA Skyway, UFM, iPerf, perftest, fio, GPCNeT, Grafana",
  },
  sections: [
    {
      title: "What it was",
      body: "Supercomputers use InfiniBand between their nodes because it's super fast, but the storage is often on Ethernet. The NVIDIA Skyway is a layer 3 gateway that sits between the two and routes IP over InfiniBand (IPoIB) to Ethernet. We had one summer to benchmark and tune it, on the cluster we had just built.",
    },
    {
      title: "What I did",
      body: "Our team got a baseline with iPerf and RDMA perftest, then tuned the Linux kernel, the network cards and the MTU. After that we tested the Skyway under congestion with a modified version of GPCNeT, isolated users with InfiniBand partition keys, and measured NFS storage with fio. UFM managed the InfiniBand network, and we built Grafana dashboards from its telemetry.",
    },
    {
      title: "How it turned out",
      body: "Tuning took one node from 123 to 170 Gb/s, and multiple nodes from 144 to 188. InfiniBand on its own gets 197. That makes the Skyway a real option for connecting the two networks without a farm of dual-homed I/O servers in between. Our team wrote a paper and a poster about it, and I got to go to SC26, the supercomputing conference.",
    },
  ],
  cover: {
    src: "/projects/skyway-gateway/cover.webp",
    alt: "InfiniBand on one side, Ethernet on the other, and the Skyway between them",
  },
};
