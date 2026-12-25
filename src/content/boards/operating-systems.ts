import {
  arrow,
  arrowAlong,
  band,
  card,
  line,
  note,
  shape,
  title,
} from "./items";
import type { BoardFill, BoardItem, BoardSpec } from "./types";

/** The computer's four pages of memory. Only the third one changes. */
const memory = (
  x: number,
  id: string,
  third: string,
  fill: BoardFill,
): BoardItem[] => [
  band([x, 452, 326, 336], undefined, id),
  ...["Page A", "Page B", third, "Page D"].map((page, index) =>
    shape(
      [x + 32, 480 + index * 72, 262, 60],
      index === 2 ? fill : "sky",
      page,
      24,
      { dashed: page === "Empty" },
    ),
  ),
];

export const operatingSystemsBoard: BoardSpec = {
  links: ["the parts", "my part", "for example"],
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
              "The course keeps solutions private, so there's no code here. This board covers the ideas and the pieces I worked on.",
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
          title: "What I did",
          width: 1160,
          items: [
            card(
              [64, 64, 1032, 248],
              "Threads",
              "I wrote the ready queue, join and the interrupt handlers, then debugged the segfaults that showed up on the course machines.",
              { fill: "sun", titleSize: 32, bodySize: 24 },
            ),
            card(
              [64, 376, 1032, 248],
              "Memory",
              "I wrote test cases for the pager: file pages that cross a boundary, the edges of the address space, and old page table entries left after a program ends.",
              { fill: "sky", titleSize: 32, bodySize: 24 },
            ),
            card(
              [64, 688, 1032, 248],
              "Files",
              "I built the socket setup and request parsing, and the helpers that create files and find free blocks.",
              { fill: "lake", titleSize: 32, bodySize: 24 },
            ),
          ],
        },
        {
          title: "When memory runs out",
          width: 1600,
          items: [
            title(
              [64, 64, 1472],
              38,
              "The pager makes room by moving a page out to disk.",
            ),
            card(
              [64, 190, 326, 196],
              "A page is missing",
              "A program needs page E, but memory is full",
              { id: "a-page-is", titleSize: 28, bodySize: 22 },
            ),
            ...memory(64, "memory-full", "Page C", "sky"),
            card(
              [446, 190, 326, 196],
              "Pick one to move",
              "One that hasn't been used lately",
              { id: "pick-one-to", fill: "sun", titleSize: 28, bodySize: 22 },
            ),
            ...memory(446, "memory-picked", "Page C", "sun"),
            card(
              [828, 190, 326, 196],
              "Save it",
              "Only if it changed since it was loaded",
              { id: "save-it", fill: "sun", titleSize: 28, bodySize: 22 },
            ),
            ...memory(828, "memory-saved", "Empty", "mist"),
            card(
              [1210, 190, 326, 196],
              "Load the new page",
              "Then the program carries on",
              { id: "load-the-new", titleSize: 28, bodySize: 22 },
            ),
            ...memory(1210, "memory-loaded", "Page E", "sun"),
            note(
              [64, 832, 1472, 112],
              "sky",
              "The program never notices, so it can act as if it has the memory to itself.",
              { size: 27, tilt: -0.2 },
            ),
          ],
          arrows: [
            arrow("a-page-is", "memory-full", "A page is missing, in memory"),
            arrow(
              "pick-one-to",
              "memory-picked",
              "Pick one to move, in memory",
            ),
            arrow("save-it", "memory-saved", "Save it, in memory"),
            arrow(
              "load-the-new",
              "memory-loaded",
              "Load the new page, in memory",
            ),
            arrow(
              "a-page-is",
              "pick-one-to",
              "From A page is missing to Pick one to move",
            ),
            arrow("pick-one-to", "save-it", "From Pick one to move to Save it"),
            arrow(
              "save-it",
              "load-the-new",
              "From Save it to Load the new page",
            ),
          ],
        },
      ],
    },
  ],
};
