import { arrow, arrowAlong, band, card, line, note, title } from "./items";
import type { BoardItem, BoardSpec } from "./types";

/** The folders on the way to a file. The held ones have a lock. */
const path = (x: number, id: string, held: readonly string[]): BoardItem[] => [
  band([x, 452, 326, 336], undefined, id),
  ...["/", "docs", "notes.txt"].map((name, index) => {
    const isHeld = held.includes(name);
    return card([x + 32, 473 + index * 105, 262, 84], name, "", {
      fill: isHeld ? "sun" : "white",
      icon: isHeld ? "lock" : undefined,
      dashed: !isHeld,
      titleSize: 24,
    });
  }),
];

export const operatingSystemsBoard: BoardSpec = {
  links: ["the parts", "what we did", "for example"],
  rows: [
    {
      height: 1040,
      frames: [
        {
          title: "The course",
          width: 880,
          items: [
            title(
              [64, 64, 752],
              44,
              "Each project was one part of an operating system.",
            ),
            card(
              [64, 232, 752, 150],
              "EECS 482, University of Michigan",
              "January to April 2026",
              { icon: "cap", fill: "mist", titleSize: 27, bodySize: 22 },
            ),
            card(
              [64, 430, 752, 150],
              "A team of three",
              "The first project was solo: a pizza delivery simulation with threads",
              { icon: "user", fill: "mist", titleSize: 27, bodySize: 22 },
            ),
            note(
              [64, 656, 752, 320],
              "sun",
              "The course keeps solutions private, so there's no code here. This board covers the ideas and how the pieces fit together.",
              { size: 28, tilt: -0.6 },
            ),
          ],
        },
        {
          title: "The three parts",
          width: 1880,
          items: [
            band([64, 64, 1752, 272]),
            card(
              [96, 96, 400, 208],
              "Thread library",
              "Lets one program do many things at once",
              { fill: "sun", titleSize: 30, bodySize: 22 },
            ),
            band([64, 384, 1752, 272]),
            card(
              [96, 416, 400, 208],
              "Memory pager",
              "Gives each program its own memory, and uses the disk when memory runs out",
              { fill: "sky", titleSize: 30, bodySize: 22 },
            ),
            band([64, 704, 1752, 272]),
            card(
              [96, 736, 400, 208],
              "File server",
              "Lets many clients use one disk over the network",
              { fill: "lake", titleSize: 30, bodySize: 22 },
            ),
            card(
              [592, 96, 320, 208],
              "Ready queue",
              "Threads waiting for a turn",
              { titleSize: 25, bodySize: 20 },
            ),
            card([1008, 96, 300, 88], "CPU 1", "running", {
              fill: "sun",
              titleSize: 22,
            }),
            card([1008, 216, 300, 88], "CPU 2", "running", {
              fill: "sun",
              titleSize: 22,
            }),
            card(
              [1404, 96, 380, 208],
              "Waiting",
              "For a lock, a signal, or another thread to finish",
              { titleSize: 25, bodySize: 20 },
            ),
            card([592, 416, 320, 208], "Program", "Asks for an address", {
              id: "program",
              titleSize: 25,
              bodySize: 20,
            }),
            card(
              [1008, 416, 300, 208],
              "Page table",
              "Knows where each page is",
              { id: "page-table", fill: "sun", titleSize: 25, bodySize: 20 },
            ),
            card([1404, 416, 380, 88], "Memory", "fast, small", {
              titleSize: 22,
            }),
            card([1404, 536, 380, 88], "Disk", "slow, big", { titleSize: 22 }),
            card(
              [592, 736, 320, 208],
              "Clients",
              "Read, write, create, delete",
              { id: "clients", titleSize: 25, bodySize: 20 },
            ),
            card(
              [1008, 736, 300, 208],
              "Server",
              "Checks the request and locks the path",
              { id: "server", fill: "sun", titleSize: 25, bodySize: 20 },
            ),
            card(
              [1404, 736, 380, 208],
              "Blocks on disk",
              "Files and folders, still safe if it stops halfway",
              { id: "blocks-on-disk", titleSize: 25, bodySize: 20 },
            ),
          ],
          arrows: [
            line([912, 200], [960, 200]),
            line([960, 140], [960, 260]),
            arrowAlong(
              [
                [960, 140],
                [1008, 140],
              ],
              "From the ready queue to CPU 1",
            ),
            arrowAlong(
              [
                [960, 260],
                [1008, 260],
              ],
              "From the ready queue to CPU 2",
            ),
            arrowAlong(
              [
                [1308, 140],
                [1404, 140],
              ],
              "From a CPU to waiting",
            ),
            arrow(
              "program",
              "page-table",
              "From the program to the page table",
            ),
            arrowAlong(
              [
                [1308, 460],
                [1404, 460],
              ],
              "From the page table to memory",
            ),
            arrowAlong(
              [
                [1308, 580],
                [1404, 580],
              ],
              "From the page table to disk",
              { dashed: true },
            ),
            arrow("clients", "server", "From clients to the server"),
            arrow(
              "server",
              "blocks-on-disk",
              "From the server to blocks on disk",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "What we did",
          width: 1160,
          items: [
            card(
              [64, 64, 1032, 248],
              "Threads",
              "We wrote the ready queue, join and the interrupt handlers, then debugged the segfaults that showed up on the course machines.",
              { fill: "sun", titleSize: 32, bodySize: 24 },
            ),
            card(
              [64, 376, 1032, 248],
              "Memory",
              "We built the page tables, then tested file pages that cross a boundary, the edges of the address space, and old page table entries left after a program ends.",
              { fill: "sky", titleSize: 32, bodySize: 24 },
            ),
            card(
              [64, 688, 1032, 248],
              "Files",
              "We built the sockets, the request parsing, the helpers that create files and find free blocks, and the locking on each path.",
              { fill: "lake", titleSize: 32, bodySize: 24 },
            ),
          ],
        },
        {
          title: "Hand-over-hand locking",
          width: 1600,
          items: [
            title(
              [64, 64, 1472],
              38,
              "To open /docs/notes.txt safely, the file server locks its way down the path.",
            ),
            card(
              [64, 190, 326, 196],
              "Lock the first folder",
              "Now nobody else can change it",
              { id: "lock-the-top", titleSize: 28, bodySize: 22 },
            ),
            ...path(64, "lock-the-top-path", ["/"]),
            card(
              [446, 190, 326, 196],
              "Lock the next one",
              "Still holding on to the first",
              { id: "lock-the-next", fill: "sun", titleSize: 28, bodySize: 22 },
            ),
            ...path(446, "lock-the-next-path", ["/", "docs"]),
            card(
              [828, 190, 326, 196],
              "Let go of the first",
              "Other clients can use it again",
              { id: "let-go", fill: "sun", titleSize: 28, bodySize: 22 },
            ),
            ...path(828, "let-go-path", ["docs"]),
            card(
              [1210, 190, 326, 196],
              "Reach the file",
              "Same moves, until you hold just the file",
              { id: "reach-the-file", titleSize: 28, bodySize: 22 },
            ),
            ...path(1210, "reach-the-file-path", ["notes.txt"]),
            note(
              [64, 832, 1472, 112],
              "sky",
              "You never let go until you hold the next one, so nobody can delete a folder you're walking through.",
              { size: 27, tilt: -0.2 },
            ),
          ],
          arrows: [
            arrow(
              "lock-the-top",
              "lock-the-top-path",
              "Lock the first folder, on the path",
            ),
            arrow(
              "lock-the-next",
              "lock-the-next-path",
              "Lock the next one, on the path",
            ),
            arrow("let-go", "let-go-path", "Let go of the first, on the path"),
            arrow(
              "reach-the-file",
              "reach-the-file-path",
              "Reach the file, on the path",
            ),
            arrow(
              "lock-the-top",
              "lock-the-next",
              "From Lock the first folder to Lock the next one",
            ),
            arrow(
              "lock-the-next",
              "let-go",
              "From Lock the next one to Let go of the first",
            ),
            arrow(
              "let-go",
              "reach-the-file",
              "From Let go of the first to Reach the file",
            ),
          ],
        },
      ],
    },
  ],
};
