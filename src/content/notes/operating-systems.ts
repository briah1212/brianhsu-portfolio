import type { ClassNote } from "@/content/projects/types";

export const operatingSystemsNote: ClassNote = {
  file: "operating-systems.md",
  text: `# Operating Systems

EECS 482, University of Michigan, January to April 2026

Building the parts of an operating system in C++. The first project was
solo, the rest were in a team of three.

## Projects

1. **Pizza delivery** - drivers and customers each run as a thread, and
   have to match up and finish a delivery.
2. **Thread library** - lets one program do many things at once. I wrote
   the ready queue, join and the interrupt handlers.
3. **Memory pager** - gives each program its own memory, and uses the
   disk when memory runs out. I wrote test cases.
4. **File server** - lets many clients use one disk over the network. I
   built the socket setup, the request parsing, and the helpers that
   create files and find free blocks.

## Code

The course keeps solutions private, so there's none here.
`,
};
