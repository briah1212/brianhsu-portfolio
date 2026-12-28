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

export const skywayGatewayBoard: BoardSpec = {
  pageFrame: "The poster and paper",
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
            band([64, 240, 256, 350], undefined, "compute"),
            shape([84, 264, 216, 141], "white", "4 compute nodes", 21),
            shape([84, 425, 216, 141], "white", "2 user nodes", 21),
            card(
              [384, 290, 224, 250],
              "InfiniBand switch",
              "NVIDIA Quantum HDR, 200 Gb/s",
              {
                id: "ib-switch",
                fill: "lake",
                titleSize: 27,
                bodySize: 22,
                centered: true,
              },
            ),
            card(
              [672, 240, 256, 350],
              "Skyway",
              "Layer 3 gateway that routes IPoIB to Ethernet",
              {
                id: "skyway",
                fill: "sun",
                titleSize: 38,
                bodySize: 24,
                centered: true,
              },
            ),
            card(
              [992, 290, 208, 250],
              "Ethernet switch",
              "Arista, 400G ports",
              {
                id: "eth-switch",
                fill: "sky",
                titleSize: 27,
                bodySize: 22,
                centered: true,
              },
            ),
            card([1264, 290, 192, 250], "Storage", "2 NFS servers", {
              id: "storage",
              titleSize: 27,
              bodySize: 22,
              centered: true,
            }),
            card(
              [64, 710, 676, 226],
              "Why it's needed",
              "InfiniBand gives the nodes RDMA and very low latency, but storage often sits on Ethernet. The usual bridge is a group of dual-homed I/O servers, with a network card on each side. That's more hardware and cabling to run.",
              { fill: "mist", titleSize: 28, bodySize: 23 },
            ),
            note(
              [784, 710, 672, 226],
              "sun",
              "The NVIDIA Skyway does that in one box, with 8 ConnectX-6 cards and up to 1.6 Tb/s in total. How much bandwidth do you lose going through it?",
              { size: 27, tilt: 0.4 },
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
              "iPerf bandwidth through the Skyway, in Gb/s",
            ),
            shape([64, 196, 34, 34], "sun", "", 16),
            text([110, 198, 200], 22, "One node", { style: "medium" }),
            shape([330, 196, 34, 34], "lake", "", 16),
            text([376, 198, 300], 22, "Multiple nodes", { style: "medium" }),
            ...round(104, "Before tuning", 123, 144),
            ...round(374, "Kernel and CPU", 143, 172),
            ...round(644, "Larger MTU", 170, 188),
            ...round(914, "InfiniBand alone", 197, 197),
            text(
              [64, 830, 1100],
              22,
              "One node stops at 170 Gb/s, most likely because the Skyway hashes by source IP, so all of its traffic takes the same path.",
            ),
            card(
              [1196, 64, 400, 222],
              "Kernel and CPU",
              "CPU governor on performance, 256 MB TCP buffers, larger NIC ring buffers, and interrupts pinned to the NUMA node",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [1196, 310, 400, 222],
              "Larger MTU",
              "Raised from 2,044 to 4,090 bytes to match on both networks, so less of the traffic is packet headers",
              { titleSize: 27, bodySize: 22 },
            ),
            note(
              [1196, 562, 400, 374],
              "sky",
              "The MTU stayed at 2,044 no matter what we set on the nodes. UFM controls it for the whole InfiniBand fabric, and the limit was one line in its config.",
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
            title([64, 64, 1632], 42, "Congestion, isolation and storage"),
            card(
              [64, 176, 520, 232],
              "Congestion",
              "We modified GPCNeT so four nodes flood the network with MPI traffic while two measure. Bandwidth barely changed, up to 384 MPI ranks.",
              { fill: "sun", titleSize: 27, bodySize: 22 },
            ),
            card(
              [620, 176, 520, 232],
              "Partitions",
              "Partition keys (PKeys) are InfiniBand's version of VLANs. Two user nodes shared one fabric but couldn't reach each other, even through the Skyway.",
              { fill: "sky", titleSize: 27, bodySize: 22 },
            ),
            card(
              [1176, 176, 520, 232],
              "NFS storage",
              "fio random reads over NFS. 4 MB blocks were the fastest. Small 4 KB reads were slow on both paths, from NFS overhead and not the gateway.",
              { fill: "lake", titleSize: 27, bodySize: 22 },
            ),
            // Busy: four nodes crowd the two that measure.
            band([64, 440, 520, 496]),
            ...[0, 1, 2, 3].map((index) =>
              shape([92, 470 + index * 110, 148, 90], "sun", "MPI traffic", 21),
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
            card([648, 798, 200, 110], "PKey 100", "", {
              id: "group-a",
              fill: "sun",
              titleSize: 25,
              centered: true,
            }),
            card([912, 798, 200, 110], "PKey 200", "", {
              id: "group-b",
              fill: "sky",
              titleSize: 25,
              centered: true,
            }),
            // Files: the same read, with and without the gateway.
            band([1176, 440, 520, 496]),
            text([1200, 462, 472], 22, "Gb/s, 4 MB blocks", {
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
              label: "From PKey 100 to the Skyway",
            },
            {
              points: [
                [1012, 798],
                [1012, 763],
                [930, 763],
                [930, 728],
              ],
              label: "From PKey 200 to the Skyway",
            },
          ],
        },
        {
          title: "The poster and paper",
          width: 1400,
          items: [
            title([64, 60, 1272], 42, "Skyway My Way! Our poster at SC26"),
            image(
              [64, 146, 1272, 794],
              "/projects/skyway-gateway/s_poster.webp",
              "Our poster, with charts for the tuning, congestion, partition and NFS tests",
              { contain: true },
            ),
          ],
        },
      ],
    },
  ],
};
