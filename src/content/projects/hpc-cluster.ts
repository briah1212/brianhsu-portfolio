import type { Project } from "./types";

export const hpcCluster: Project = {
  slug: "hpc-cluster",
  title: "Building an HPC cluster",
  type: "systems",
  year: "2026",
  summary:
    "Ten servers in a rack, turned into a small supercomputer from scratch.",
  tags: ["Rocky Linux", "iPXE", "OpenCHAMI", "Ansible", "Slurm"],
  facts: {
    role: "HPC fellow, team of three",
    when: "Summer 2026",
    with: "Los Alamos National Laboratory",
    builtWith: "Rocky Linux, iPXE, OpenCHAMI, Ansible, Slurm",
  },
  sections: [
    {
      title: "What it was",
      body: "My fellowship at Los Alamos started with a rack of ten servers. Two teammates and I had about a month to turn it into a working cluster: one head node that runs everything, and nine nodes that do the work.",
    },
    {
      title: "What we did",
      body: "We ran the cables, installed Rocky Linux on the head node, and got one node to boot over the network by hand with DHCP, TFTP and iPXE. Then we used OpenCHAMI to provision all of them, Ansible to keep the setup as code, Slurm to schedule jobs, and UFM to manage the InfiniBand network.",
    },
    {
      title: "How it turned out",
      body: "The cluster worked, and we used it to test the NVIDIA Skyway for the rest of the summer. It was a long process of learning, because there are so many different components to set up. I learned a lot about how HPC systems work, the hardware, and the architecture decisions behind them.",
    },
  ],
  cover: {
    src: "/projects/hpc-cluster/cover.webp",
    alt: "A rack with two switches, a head node and nine more nodes",
  },
};
