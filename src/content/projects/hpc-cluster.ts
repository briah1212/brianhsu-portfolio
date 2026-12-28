import type { Project } from "./types";

export const hpcCluster: Project = {
  slug: "hpc-cluster",
  title: "Building an HPC cluster",
  type: "systems",
  year: "2026",
  summary:
    "Ten bare servers turned into an InfiniBand cluster that boots over the network and runs Slurm jobs.",
  tags: ["InfiniBand", "iPXE", "Ansible", "Slurm", "Rocky Linux"],
  facts: {
    role: "HPC fellow",
    when: "Summer 2026",
    with: "Los Alamos National Laboratory",
    builtWith:
      "Rocky Linux, iPXE, OpenCHAMI, Podman, Ansible, Slurm, NVIDIA UFM, Grafana",
  },
  sections: [
    {
      title: "What it was",
      body: "At Los Alamos our team started with a rack of ten servers and about a month to turn it into a working HPC cluster: one head node that runs the services, and nine stateless compute nodes connected with 200 Gb/s InfiniBand.",
    },
    {
      title: "What I did",
      body: "Our team cabled the rack, installed Rocky Linux on the head node, and booted one node over the network by hand with DHCP, TFTP and iPXE. Then we automated it for all nine, with SquashFS images that run from memory, cloud-init for each node's settings, and Ansible to keep the head node as code. On top of that we set up NVIDIA's OFED drivers and UFM for InfiniBand, Slurm to schedule jobs, Lmod for compilers and MPI, and Grafana for monitoring.",
    },
    {
      title: "How it turned out",
      body: "The cluster worked, and we used it to test the NVIDIA Skyway for the rest of the summer. It was a long process of learning, because there are so many different components to set up. I learned a lot about how HPC systems work: the hardware, the two networks, and why large machines use stateless nodes and automated provisioning.",
    },
  ],
  cover: {
    src: "/projects/hpc-cluster/cover.webp",
    alt: "A rack with two switches, a head node and nine more nodes",
  },
};
