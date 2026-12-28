import { operatingSystemsNote } from "@/content/notes/operating-systems";
import type { Project } from "./types";

export const operatingSystems: Project = {
  slug: "operating-systems",
  title: "Operating systems",
  type: "academics",
  year: "2026",
  summary:
    "A thread library, a memory pager and a file server, written in C++ in a team of three.",
  tags: ["C++", "Linux", "Sockets"],
  facts: {
    role: "Software engineer, team of three",
    when: "Jan to Apr 2026",
    with: "EECS 482, University of Michigan",
    builtWith: "C++ on Linux",
  },
  parts: [
    {
      title: "Pizza delivery",
      body: "Drivers and customers each run as a thread, and have to match up and finish a delivery. This was the solo project.",
    },
    {
      title: "Thread library",
      body: "Lets one program do many things at once.",
    },
    {
      title: "Memory pager",
      body: "Gives each program its own memory, and uses the disk when memory runs out.",
    },
    {
      title: "File server",
      body: "Lets many clients use one disk over the network.",
    },
  ],
  sections: [
    {
      title: "What it was",
      body: "EECS 482 has you build parts of an operating system: one that runs many threads, one that gives each program its own memory, and one that lets many clients share a disk.",
    },
    {
      title: "What we did",
      body: "For the thread library we wrote the ready queue, join and the interrupt handlers that share the CPUs between threads. For the pager we built the page tables and the paging between memory and disk, then tested the edges of the address space. For the file server we built the sockets, the request parsing, the block allocation and hand-over-hand locking, so many clients can use one disk at once.",
    },
    {
      title: "Lessons",
      body: "An operating system is really about sharing, abstracting and creating illusions. Threads share the CPU, programs share memory and clients share a disk, but none of them can see it, because the OS keeps them from looking at each other. It was super useful for learning how computers work under the hood.",
    },
  ],
  cover: {
    src: "/projects/operating-systems/cover.webp",
    alt: "Three stacked layers: threads, memory and files",
  },
  mac: {
    id: "eecs482",
    folder: "academics",
    name: "EECS 482 Operating Systems",
    note: operatingSystemsNote,
  },
};
