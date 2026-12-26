import { arrow, arrowAlong, band, card, note, shape, title } from "./items";
import type { BoardFill, BoardItem, BoardSpec } from "./types";

/** What is in the rack, top to bottom. */
const RACK: readonly { name: string; fill: BoardFill }[] = [
  { name: "Ethernet switch", fill: "sky" },
  { name: "InfiniBand switch", fill: "lake" },
  { name: "Head node", fill: "sun" },
  ...Array.from({ length: 9 }, (_, index) => ({
    name: `Node ${index + 1}`,
    fill: "white" as const,
  })),
];

const STEP = { width: 421, height: 236, gap: 56 };

/** One step of the boot, with the tools behind it underneath. */
const step = (
  number: number,
  name: string,
  body: string,
  tools: string,
  fill: BoardFill,
): BoardItem[] => {
  const x = 64 + ((number - 1) % 4) * (STEP.width + STEP.gap);
  const y = number <= 4 ? 188 : 612;
  return [
    card([x, y, STEP.width, STEP.height], `${number}. ${name}`, body, {
      id: `step-${number}`,
      fill,
      titleSize: 29,
      bodySize: 22,
    }),
    shape([x, y + STEP.height + 20, STEP.width, 60], "mist", tools, 21, {
      dashed: true,
    }),
  ];
};

export const hpcClusterBoard: BoardSpec = {
  links: ["turn it on", "now all nine", "looking back"],
  rows: [
    {
      height: 1040,
      frames: [
        {
          title: "The rack",
          width: 940,
          items: [
            title(
              [64, 64, 812],
              42,
              "Ten servers in a rack. We did the rest, from the cables up.",
            ),
            band([64, 204, 376, 772]),
            ...RACK.map(({ name, fill }, index) =>
              shape([84, 224 + index * 61.5, 336, 55], fill, name, 21),
            ),
            card(
              [480, 204, 396, 170],
              "Ethernet switch",
              "Boots and manages the nodes",
              { fill: "sky", titleSize: 27, bodySize: 22 },
            ),
            card(
              [480, 398, 396, 170],
              "InfiniBand switch",
              "200 Gb/s between nodes, for the real work",
              { fill: "lake", titleSize: 27, bodySize: 22 },
            ),
            card(
              [480, 592, 396, 170],
              "Head node",
              "Runs everything the other nodes need",
              { fill: "sun", titleSize: 27, bodySize: 22 },
            ),
            card(
              [480, 786, 396, 190],
              "Nine more nodes",
              "They keep nothing. Each one gets its system from the head node when it boots",
              { titleSize: 27, bodySize: 22 },
            ),
          ],
        },
        {
          title: "How a node boots",
          width: 1980,
          items: [
            title(
              [64, 64, 1852],
              42,
              "The nodes start with nothing, so everything comes over the network.",
            ),
            ...step(
              1,
              "Power on",
              "The head node tells the server's management chip to turn it on.",
              "IPMI",
              "white",
            ),
            ...step(
              2,
              "Get an address",
              "The node asks the network who it is. The head node knows its network card, and replies with an IP address.",
              "DHCP",
              "sky",
            ),
            ...step(
              3,
              "Get a bootloader",
              "The reply also says where to find iPXE, a small program that can load the rest.",
              "PXE and TFTP",
              "sky",
            ),
            ...step(
              4,
              "Read the boot script",
              "iPXE asks the head node what to run: which kernel, and which image.",
              "iPXE and HTTP",
              "sky",
            ),
            ...step(
              5,
              "Start Linux",
              "It downloads the kernel and a tiny starter system, and runs them in memory.",
              "Kernel and initramfs",
              "sun",
            ),
            ...step(
              6,
              "Load the real system",
              "The starter system pulls the full Rocky Linux image and switches over to it.",
              "SquashFS image",
              "sun",
            ),
            ...step(
              7,
              "Make it its own",
              "Every node gets the same image, so this adds what's different: its keys, network and settings.",
              "cloud-init",
              "sun",
            ),
            ...step(
              8,
              "Ready for jobs",
              "The scheduler sees the node and can start sending it work.",
              "Slurm",
              "lake",
            ),
          ],
          arrows: [
            arrow("step-1", "step-2", "From step 1 to step 2"),
            arrow("step-2", "step-3", "From step 2 to step 3"),
            arrow("step-3", "step-4", "From step 3 to step 4"),
            arrowAlong(
              [
                [1705, 504],
                [1705, 558],
                [274, 558],
                [274, 612],
              ],
              "From step 4 to step 5",
            ),
            arrow("step-5", "step-6", "From step 5 to step 6"),
            arrow("step-6", "step-7", "From step 6 to step 7"),
            arrow("step-7", "step-8", "From step 7 to step 8"),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "The tools",
          width: 1600,
          items: [
            title(
              [64, 64, 1472],
              40,
              "We got one node to boot by hand, then set up tools to run them all.",
            ),
            card(
              [64, 184, 400, 300],
              "By hand",
              "One node, with DHCP, TFTP, iPXE and a web server that we configured ourselves",
              { id: "by-hand", titleSize: 31, bodySize: 23 },
            ),
            card(
              [600, 184, 400, 300],
              "OpenCHAMI",
              "Knows every node, what each one should boot, and what to set up after",
              { id: "openchami", fill: "sun", titleSize: 31, bodySize: 23 },
            ),
            card(
              [1136, 184, 400, 300],
              "Ansible",
              "The setup written as code and kept in Git, so we could wipe the head node and get it all back",
              { id: "ansible", fill: "sky", titleSize: 31, bodySize: 23 },
            ),
            band([64, 540, 1472, 210]),
            card(
              [88, 564, 456, 162],
              "Slurm",
              "Takes in jobs and picks which nodes run them",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [572, 564, 456, 162],
              "UFM and OpenSM",
              "Run the InfiniBand network",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [1056, 564, 456, 162],
              "Grafana",
              "Dashboards for what the network is doing",
              { titleSize: 27, bodySize: 22 },
            ),
            note(
              [64, 800, 1472, 136],
              "sun",
              "OpenCHAMI is open source and started at Los Alamos. On a huge machine its services would run in Kubernetes. With ten nodes, ours ran in Podman containers.",
              { size: 25, tilt: -0.2 },
            ),
          ],
          arrows: [
            arrow("by-hand", "openchami", "From By hand to OpenCHAMI"),
            arrow("openchami", "ansible", "From OpenCHAMI to Ansible"),
          ],
        },
        {
          title: "Lessons",
          width: 1220,
          items: [
            card(
              [64, 64, 1092, 206],
              "Check the hardware too",
              "One node only got 30 Gb/s instead of 197. We swapped the network cards and both were fine. It was the slot on the motherboard, and moving the card fixed it.",
              { fill: "sun", titleSize: 31, bodySize: 24 },
            ),
            card(
              [64, 298, 1092, 206],
              "The order matters",
              "Some of our network interfaces disappeared on every reboot. The nodes keep nothing, so each piece has to come back in the right order. We had Ansible do it.",
              { fill: "sky", titleSize: 31, bodySize: 24 },
            ),
            card(
              [64, 532, 1092, 206],
              "Set it up like there are thousands",
              "Nodes that keep nothing, and one place that knows about all of them. It's a lot for ten servers, but it's how you run ten thousand.",
              { fill: "lake", titleSize: 31, bodySize: 24 },
            ),
            note(
              [64, 780, 1092, 156],
              "sun",
              "The hard part was how many different components there are, and they all have to work together.",
              { size: 28, tilt: -0.3 },
            ),
          ],
        },
      ],
    },
  ],
};
