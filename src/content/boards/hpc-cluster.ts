import { arrow, arrowAlong, band, card, shape, title } from "./items";
import type { BoardFill, BoardItem, BoardSpec } from "./types";

const STEP = { width: 421, height: 300, gap: 56 };

/** One step of the boot, with the tools behind it underneath. */
const step = (
  number: number,
  name: string,
  body: string,
  tools: string,
  fill: BoardFill,
): BoardItem[] => {
  const x = 64 + ((number - 1) % 4) * (STEP.width + STEP.gap);
  const y = number <= 4 ? 176 : 644;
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
      height: 1088,
      frames: [
        {
          title: "The rack",
          width: 1000,
          items: [
            title(
              [64, 64, 872],
              40,
              "Ten Intel servers and two separate networks",
            ),
            card(
              [64, 184, 872, 188],
              "Head node",
              "Rocky Linux 9 on two mirrored drives (RAID 1). It runs DHCP, the boot services, the node images, NFS storage, and the Slurm controller.",
              { id: "head", fill: "sun", titleSize: 31, bodySize: 24 },
            ),
            card(
              [64, 468, 408, 254],
              "Ethernet",
              "1 Gb/s management network for PXE boot, provisioning, SSH, and each server's BMC",
              { id: "ethernet", fill: "sky", titleSize: 31, bodySize: 24 },
            ),
            card(
              [528, 468, 408, 254],
              "InfiniBand",
              "NVIDIA Quantum switch with 40 HDR ports. 200 Gb/s, with RDMA between nodes",
              { id: "infiniband", fill: "lake", titleSize: 31, bodySize: 24 },
            ),
            card(
              [64, 818, 872, 206],
              "Nodes 1 to 9",
              "Stateless compute nodes with NVIDIA ConnectX-6 cards. The operating system runs from memory, so every reboot starts from a clean copy of the same image.",
              { id: "nodes", titleSize: 31, bodySize: 24 },
            ),
          ],
          arrows: [
            arrowAlong(
              [
                [268, 372],
                [268, 468],
              ],
              "From the head node to Ethernet",
            ),
            arrowAlong(
              [
                [732, 372],
                [732, 468],
              ],
              "From the head node to InfiniBand",
            ),
            arrowAlong(
              [
                [268, 722],
                [268, 818],
              ],
              "From Ethernet to the nodes",
            ),
            arrowAlong(
              [
                [732, 722],
                [732, 818],
              ],
              "From InfiniBand to the nodes",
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
              "Network boot, from powered off to running Slurm jobs",
            ),
            ...step(
              1,
              "Power on",
              "PowerMan sends an IPMI command to the node's BMC, a small controller that stays on when the server is off. UEFI is set to boot from the network.",
              "PowerMan, IPMI, BMC",
              "white",
            ),
            ...step(
              2,
              "Get an address",
              "The network card broadcasts a DHCP request. The server finds its MAC address in the node inventory, then replies with a fixed IP and a boot file.",
              "CoreDHCP, MAC address",
              "sky",
            ),
            ...step(
              3,
              "Load iPXE",
              "The PXE client in the firmware downloads the iPXE bootloader over TFTP. iPXE can use HTTP and run scripts, so it takes over from here.",
              "PXE, TFTP, iPXE",
              "sky",
            ),
            ...step(
              4,
              "Get the boot script",
              "iPXE asks the boot script service what this node should run. The script has the URLs for the kernel and initramfs, plus the kernel parameters.",
              "iPXE script, HTTP API",
              "sky",
            ),
            ...step(
              5,
              "Start the kernel",
              "The Linux kernel and initramfs load into memory. Dracut brings up the network card and reads the root image's address from the kernel parameters.",
              "vmlinuz, initramfs, dracut",
              "sun",
            ),
            ...step(
              6,
              "Mount the root image",
              "Dracut downloads a read-only SquashFS image of Rocky Linux from S3 storage, adds a tmpfs overlay for writes, and hands over to systemd.",
              "SquashFS, S3, OverlayFS",
              "sun",
            ),
            ...step(
              7,
              "Configure the node",
              "All nine nodes boot the same image. cloud-init then adds what can't be in it: hostname, users, SSH and MUNGE keys, NFS mounts, and the InfiniBand IP.",
              "cloud-init, YAML, NFS, IPoIB",
              "sun",
            ),
            ...step(
              8,
              "Join the cluster",
              "The subnet manager brings up the InfiniBand link, and slurmd registers with the controller. The node shows as idle and can take jobs.",
              "OpenSM, slurmd, MUNGE",
              "lake",
            ),
          ],
          arrows: [
            arrow("step-1", "step-2", "From step 1 to step 2"),
            arrow("step-2", "step-3", "From step 2 to step 3"),
            arrow("step-3", "step-4", "From step 3 to step 4"),
            arrowAlong(
              [
                [1705, 556],
                [1705, 600],
                [274, 600],
                [274, 644],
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
              "One node by hand first, then the same thing automated for all nine",
            ),
            card(
              [64, 176, 400, 300],
              "By hand",
              "dnsmasq for DHCP and TFTP, an iPXE script, nginx to serve files over HTTP, and a root filesystem built with dnf",
              { id: "by-hand", titleSize: 31, bodySize: 23 },
            ),
            card(
              [600, 176, 400, 300],
              "Provisioning",
              "OpenCHAMI keeps the inventory, boot scripts and cloud-init behind one API. It runs in Podman here, and on Kubernetes at larger scale.",
              { id: "provisioning", fill: "sun", titleSize: 31, bodySize: 23 },
            ),
            card(
              [1136, 176, 400, 300],
              "Ansible",
              "The head node as code. Kickstart reinstalls Rocky Linux, then playbooks and roles in Git set every service up again.",
              { id: "ansible", fill: "sky", titleSize: 31, bodySize: 23 },
            ),
            band([64, 524, 1472, 412]),
            card(
              [88, 548, 456, 170],
              "NVIDIA DOCA-OFED",
              "InfiniBand drivers and RDMA tools, built on the OpenFabrics stack",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [572, 548, 456, 170],
              "NVIDIA UFM and OpenSM",
              "Manage the InfiniBand fabric: subnet, routes and partitions",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [1056, 548, 456, 170],
              "Slurm",
              "Queues jobs and allocates nodes, with MUNGE for authentication",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [88, 742, 456, 170],
              "Buildah and Podman",
              "Build the node images in layers, the same way as containers",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [572, 742, 456, 170],
              "OpenHPC and Lmod",
              "Compilers and MPI libraries like GCC and Open MPI, loaded as modules",
              { titleSize: 27, bodySize: 22 },
            ),
            card(
              [1056, 742, 456, 170],
              "Grafana and Prometheus",
              "Dashboards for live InfiniBand telemetry from UFM",
              { titleSize: 27, bodySize: 22 },
            ),
          ],
          arrows: [
            arrow("by-hand", "provisioning", "From By hand to Provisioning"),
            arrow("provisioning", "ansible", "From Provisioning to Ansible"),
          ],
        },
        {
          title: "Lessons",
          width: 1520,
          items: [
            title(
              [64, 64, 1392],
              40,
              "What we ran into, and the scaling problem behind it",
            ),
            card(
              [64, 176, 676, 368],
              "Configuration drift",
              "When every node has its own disk, small differences build up, and they're hard to find across thousands of nodes. Stateless nodes avoid this. An update is one new image and a reboot, and all of them match.",
              { fill: "sun", titleSize: 31, bodySize: 25 },
            ),
            card(
              [780, 176, 676, 368],
              "Boot order",
              "The InfiniBand partition interfaces disappeared on every reboot, because the kernel doesn't create them on its own. The driver, the parent interface, the partition and then NetworkManager have to come up in that order, so Ansible does it at boot.",
              { fill: "sky", titleSize: 31, bodySize: 25 },
            ),
            card(
              [64, 580, 676, 356],
              "The slowest node",
              "One node got 30 Gb/s instead of 197. lspci showed a bad PCIe slot that wasn't using all 16 lanes. Parallel MPI jobs wait for their slowest node, so one bad slot can hold back every node in the job.",
              { fill: "lake", titleSize: 31, bodySize: 25 },
            ),
            card(
              [780, 580, 676, 356],
              "Single point of failure",
              "All nine nodes boot from one head node. That works for ten servers. Larger systems run several copies of the DHCP, boot and image services for high availability, which is where Kubernetes comes in.",
              { titleSize: 31, bodySize: 25 },
            ),
          ],
        },
      ],
    },
  ],
};
