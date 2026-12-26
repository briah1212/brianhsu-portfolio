import {
  arrow,
  arrowAlong,
  band,
  bar,
  card,
  image,
  line,
  note,
  shape,
  text,
  title,
} from "./items";
import type { BoardItem, BoardSpec } from "./types";

/** Where the bars stand, and how tall 1 Gb/s is. */
const FLOOR = 740;
const SCALE = 2.45;

/** Two bars for one round of tuning: one sender, and several at once. */
const round = (x: number, name: string, one: number, many: number) => {
  const column = (at: number, value: number, fill: "sun" | "lake") => [
    bar([at, FLOOR - value * SCALE, 104, value * SCALE], fill),
    text([at, FLOOR - value * SCALE - 42, 104], 27, String(value), {
      style: "strong",
      centered: true,
    }),
  ];
  return [
    ...column(x, one, "sun"),
    ...column(x + 112, many, "lake"),
    text([x - 17, FLOOR + 18, 250], 23, name, {
      style: "strong",
      centered: true,
    }),
  ] satisfies BoardItem[];
};

const nodes = (names: readonly string[], x: number, y: number): BoardItem[] =>
  names.map((name, index) =>
    shape([x, y + index * 70, 190, 62], "white", name, 21),
  );

export const skywayGatewayBoard: BoardSpec = {
  links: ["so we tuned it", "then we pushed it", "and wrote it up"],
  rows: [
    {
      height: 1000,
      frames: [
        {
          title: "The setup",
          width: 1520,
          items: [
            title(
              [64, 64, 1392],
              42,
              "The compute nodes use InfiniBand. The storage uses Ethernet.",
            ),
            band([64, 180, 238, 470], undefined, "compute"),
            ...nodes(
              [
                "Compute 1",
                "Compute 2",
                "Compute 3",
                "Compute 4",
                "User 1",
                "User 2",
              ],
              88,
              208,
            ),
            card([382, 330, 216, 170], "InfiniBand switch", "200 Gb/s", {
              id: "ib-switch",
              fill: "lake",
              titleSize: 25,
              bodySize: 21,
              centered: true,
            }),
            card([678, 290, 244, 250], "Skyway", "Translates between the two", {
              id: "skyway",
              fill: "sun",
              titleSize: 34,
              bodySize: 22,
              centered: true,
            }),
            card([1002, 330, 200, 170], "Ethernet switch", "400G", {
              id: "eth-switch",
              fill: "sky",
              titleSize: 25,
              bodySize: 21,
              centered: true,
            }),
            band([1282, 306, 174, 218], undefined, "storage"),
            shape([1298, 334, 142, 74], "white", "Storage 1", 20),
            shape([1298, 422, 142, 74], "white", "Storage 2", 20),
            card(
              [64, 710, 676, 226],
              "Why it's needed",
              "Nodes talk to each other over InfiniBand because it's fast with very little delay. The usual way to reach Ethernet storage is a set of extra servers in the middle, with a card for each network.",
              { fill: "mist", titleSize: 28, bodySize: 23 },
            ),
            note(
              [784, 710, 672, 226],
              "sun",
              "The Skyway is one box that does that job. How much speed do you lose going through it?",
              { size: 29, tilt: 0.4 },
            ),
          ],
          arrows: [
            arrow("compute", "ib-switch", "From the nodes to InfiniBand"),
            arrow("ib-switch", "skyway", "From InfiniBand to the Skyway"),
            arrow("skyway", "eth-switch", "From the Skyway to Ethernet"),
            arrow("eth-switch", "storage", "From Ethernet to the storage"),
          ],
        },
        {
          title: "Tuning it",
          width: 1660,
          items: [
            title(
              [64, 64, 1000],
              42,
              "Speed through the Skyway, in Gb/s, before and after tuning",
            ),
            shape([64, 196, 34, 34], "sun", "", 16),
            text([110, 198, 200], 22, "One sender", { style: "medium" }),
            shape([330, 196, 34, 34], "lake", "", 16),
            text([376, 198, 300], 22, "Several at once", { style: "medium" }),
            ...round(104, "Out of the box", 123, 144),
            ...round(374, "Kernel and CPU", 143, 172),
            ...round(644, "Bigger packets", 170, 188),
            ...round(914, "InfiniBand alone", 197, 197),
            text(
              [64, 830, 1100],
              22,
              "We measured with iPerf. InfiniBand alone is the most we could hope for.",
            ),
            card(
              [1196, 64, 400, 222],
              "Kernel and CPU",
              "CPU at full speed all the time, and much bigger buffers for network traffic",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [1196, 310, 400, 222],
              "Bigger packets",
              "From 2,044 to 4,090 bytes each, so less time goes into headers",
              { titleSize: 27, bodySize: 22 },
            ),
            note(
              [1196, 562, 400, 374],
              "sky",
              "The packet size stayed stuck no matter what I changed. It was one setting, hidden in the software that manages the InfiniBand network.",
              { size: 26, tilt: 0.7 },
            ),
          ],
          arrows: [line([64, FLOOR], [1150, FLOOR])],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "The other tests",
          width: 1760,
          items: [
            title([64, 64, 1632], 42, "Three more things a real cluster needs"),
            card(
              [64, 176, 520, 232],
              "Does it hold up when it's busy?",
              "Four nodes flooded the network while two others measured. Speed barely changed, even at 384 processes.",
              { fill: "sun", titleSize: 27, bodySize: 22 },
            ),
            card(
              [620, 176, 520, 232],
              "Do separate groups stay separate?",
              "Two user nodes shared the network but couldn't see each other, and that held through the Skyway.",
              { fill: "sky", titleSize: 27, bodySize: 22 },
            ),
            card(
              [1176, 176, 520, 232],
              "Can you read files through it?",
              "Yes. Reading in big blocks worked best, and tiny reads were slow with or without the Skyway.",
              { fill: "lake", titleSize: 27, bodySize: 22 },
            ),
            // Busy: four nodes crowd the two that measure.
            band([64, 440, 520, 496]),
            ...[0, 1, 2, 3].map((index) =>
              shape([92, 470 + index * 110, 148, 90], "sun", "Traffic", 21),
            ),
            card([300, 600, 256, 170], "Skyway", "", {
              titleSize: 29,
              centered: true,
            }),
            shape([300, 470, 256, 90], "white", "Measuring", 21),
            shape([300, 810, 256, 90], "white", "Measuring", 21),
            // Partitions: both reach the storage, not each other.
            band([620, 440, 520, 496]),
            card([740, 468, 280, 100], "Storage", "", {
              id: "shared-storage",
              titleSize: 26,
              centered: true,
            }),
            card([740, 628, 280, 100], "Skyway", "", {
              id: "shared-skyway",
              titleSize: 26,
              centered: true,
            }),
            card([648, 798, 200, 110], "Group A", "", {
              id: "group-a",
              fill: "sun",
              titleSize: 25,
              centered: true,
            }),
            card([912, 798, 200, 110], "Group B", "", {
              id: "group-b",
              fill: "sky",
              titleSize: 25,
              centered: true,
            }),
            // Files: the same read, with and without the gateway.
            band([1176, 440, 520, 496]),
            text([1200, 462, 472], 22, "Gb/s, reading 4 MB at a time", {
              style: "medium",
              centered: true,
            }),
            bar([1240, 846 - 114 * 2.7, 148, 114 * 2.7], "white"),
            text([1240, 846 - 114 * 2.7 - 38, 148], 27, "114", {
              style: "strong",
              centered: true,
            }),
            text([1212, 864, 204], 21, "Ethernet only", { centered: true }),
            bar([1484, 846 - 93 * 2.7, 148, 93 * 2.7], "sun"),
            text([1484, 846 - 93 * 2.7 - 38, 148], 27, "93", {
              style: "strong",
              centered: true,
            }),
            text([1456, 864, 204], 21, "With the Skyway", {
              centered: true,
            }),
          ],
          arrows: [
            // Traffic from all four meets on one line into the Skyway.
            ...[515, 625, 735, 845].map((y) => line([240, y], [268, y])),
            line([268, 515], [268, 845]),
            arrowAlong(
              [
                [268, 685],
                [300, 685],
              ],
              "From the traffic to the Skyway",
            ),
            arrowAlong(
              [
                [428, 560],
                [428, 600],
              ],
              "From one measuring node to the Skyway",
            ),
            arrowAlong(
              [
                [428, 774],
                [428, 810],
              ],
              "From the Skyway to the other measuring node",
            ),
            arrowAlong(
              [
                [880, 628],
                [880, 574],
              ],
              "From the Skyway to the storage",
            ),
            {
              points: [
                [748, 798],
                [748, 763],
                [830, 763],
                [830, 728],
              ],
              label: "From group A to the Skyway",
            },
            {
              points: [
                [1012, 798],
                [1012, 763],
                [930, 763],
                [930, 728],
              ],
              label: "From group B to the Skyway",
            },
          ],
        },
        {
          title: "The poster and paper",
          width: 1420,
          items: [
            title(
              [64, 64, 1292],
              42,
              "Skyway My Way! Our poster at SC26, the supercomputing conference",
            ),
            image(
              [64, 220, 800, 496],
              "/projects/skyway-gateway/s_poster.webp",
              "Our poster, with charts for the tuning, congestion, partition and file tests",
              { contain: true },
            ),
            card([904, 220, 452, 496], "Me at the conference", "", {
              dashed: true,
              fill: "mist",
              titleSize: 26,
              centered: true,
            }),
            card(
              [64, 756, 626, 180],
              "Check which network you're on",
              "My first file tests never touched the Skyway. They were going over the management network.",
              { fill: "sun", titleSize: 26, bodySize: 22 },
            ),
            card(
              [730, 756, 626, 180],
              "Test one, then test many",
              "One sender stops at 170. Sending from several at once showed that the Skyway itself can do more.",
              { fill: "sky", titleSize: 26, bodySize: 22 },
            ),
          ],
        },
      ],
    },
  ],
};
