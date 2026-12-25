import { arrow, band, card, note, shape, text, title } from "./items";
import type { BoardSpec } from "./types";

/** Seven qubits in a ring. The third has an error. */
const QUBITS = [
  [278, 298],
  [427, 370],
  [463, 530],
  [360, 659],
  [196, 659],
  [93, 530],
  [129, 370],
].map(([x, y], index) =>
  shape([x, y, 104, 104], index === 2 ? "sun" : "sky", String(index + 1), 31, {
    round: true,
    dashed: index === 2,
  }),
);

export const quantumComputingBoard: BoardSpec = {
  links: ["what we built", "month by month", "for example"],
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
              42,
              "We started with the math and ended by fixing a quantum computer's mistakes.",
            ),
            card(
              [64, 252, 752, 150],
              "EECS 479, University of Michigan",
              "January to April 2025",
              { icon: "cap", fill: "mist", titleSize: 27, bodySize: 22 },
            ),
            card(
              [64, 442, 752, 150],
              "Four projects, each on my own",
              "Plus labs, homework and three exams",
              { icon: "user", fill: "mist", titleSize: 27, bodySize: 22 },
            ),
            note(
              [64, 650, 356, 326],
              "sun",
              "A qubit can be a mix of 0 and 1. When you measure it, you get one or the other.",
              { size: 25, tilt: -0.8 },
            ),
            note(
              [460, 650, 356, 326],
              "sky",
              "A quantum program shifts the odds, so the right answer is the one you are likely to see.",
              { size: 25, tilt: 0.8 },
            ),
          ],
        },
        {
          title: "The four projects",
          width: 1880,
          items: [
            band([64, 64, 1752, 206]),
            card(
              [96, 92, 460, 150],
              "The math",
              "Complex numbers, in plain Python",
              { titleSize: 31, bodySize: 22 },
            ),
            card([660, 112, 332, 110], "A state", "", {
              id: "a-state",
              titleSize: 27,
              centered: true,
            }),
            card([1052, 112, 332, 110], "A gate", "", {
              id: "a-gate",
              fill: "sun",
              titleSize: 27,
              centered: true,
            }),
            card([1444, 112, 332, 110], "The new state", "", {
              id: "the-new-state",
              titleSize: 27,
              centered: true,
            }),
            band([64, 298, 1752, 206]),
            card(
              [96, 326, 460, 150],
              "A simulator",
              "A small quantum computer, in NumPy",
              { fill: "sun", titleSize: 31, bodySize: 22 },
            ),
            card([660, 346, 332, 110], "A circuit", "", {
              id: "a-circuit",
              titleSize: 27,
              centered: true,
            }),
            card([1052, 346, 332, 110], "Every amplitude", "", {
              id: "every-amplitude",
              fill: "sun",
              titleSize: 27,
              centered: true,
            }),
            card([1444, 346, 332, 110], "A measurement", "", {
              id: "a-measurement",
              titleSize: 27,
              centered: true,
            }),
            band([64, 532, 1752, 206]),
            card(
              [96, 560, 460, 150],
              "A study group picker",
              "Grover's search, in Qiskit",
              { fill: "sky", titleSize: 31, bodySize: 22 },
            ),
            card([660, 580, 332, 110], "The rules", "", {
              id: "the-rules",
              titleSize: 27,
              centered: true,
            }),
            card([1052, 580, 332, 110], "Grover's search", "", {
              id: "grovers-search",
              fill: "sun",
              titleSize: 27,
              centered: true,
            }),
            card([1444, 580, 332, 110], "A group that fits", "", {
              id: "a-group-that",
              titleSize: 27,
              centered: true,
            }),
            band([64, 766, 1752, 206]),
            card(
              [96, 794, 460, 150],
              "An error-fixing library",
              "The Steane code, in Qiskit",
              { fill: "lake", titleSize: 31, bodySize: 22 },
            ),
            card([660, 814, 332, 110], "One qubit", "", {
              id: "one-qubit",
              titleSize: 27,
              centered: true,
            }),
            card([1052, 814, 332, 110], "Stored across seven", "", {
              id: "stored-across-seven",
              fill: "sun",
              titleSize: 27,
              centered: true,
            }),
            card([1444, 814, 332, 110], "Errors get fixed", "", {
              id: "errors-get-fixed",
              titleSize: 27,
              centered: true,
            }),
          ],
          arrows: [
            arrow("a-state", "a-gate", "From A state to A gate"),
            arrow("a-gate", "the-new-state", "From A gate to The new state"),
            arrow(
              "a-circuit",
              "every-amplitude",
              "From A circuit to Every amplitude",
            ),
            arrow(
              "every-amplitude",
              "a-measurement",
              "From Every amplitude to A measurement",
            ),
            arrow(
              "the-rules",
              "grovers-search",
              "From The rules to Grover's search",
            ),
            arrow(
              "grovers-search",
              "a-group-that",
              "From Grover's search to A group that fits",
            ),
            arrow(
              "one-qubit",
              "stored-across-seven",
              "From One qubit to Stored across seven",
            ),
            arrow(
              "stored-across-seven",
              "errors-get-fixed",
              "From Stored across seven to Errors get fixed",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "The semester",
          width: 1600,
          items: [
            title([64, 64, 1472], 38, "What we covered, from January to April"),
            card([64, 212, 326, 190], "Qubits", "January", {
              id: "qubits",
              fill: "sun",
              titleSize: 32,
              bodySize: 23,
            }),
            card(
              [64, 482, 326, 440],
              "In one lab we found a hidden qubit by measuring it 1,024 times.",
              "",
              { id: "in-one-lab", titleSize: 27 },
            ),
            card([446, 212, 326, 190], "Algorithms", "February and March", {
              id: "algorithms",
              fill: "sky",
              titleSize: 32,
              bodySize: 23,
            }),
            card(
              [446, 482, 326, 440],
              "Deutsch-Jozsa, Grover's search and phase estimation.",
              "",
              { id: "deutschjozsa-grovers-search", titleSize: 27 },
            ),
            card([828, 212, 326, 190], "Errors", "April", {
              id: "errors",
              fill: "lake",
              titleSize: 32,
              bodySize: 23,
            }),
            card(
              [828, 482, 326, 440],
              "We added noise to a qubit, then corrected it.",
              "",
              { id: "we-added-noise", titleSize: 27 },
            ),
            card([1210, 212, 326, 190], "Real machines", "April, in lecture", {
              id: "real-machines",
              fill: "mist",
              titleSize: 32,
              bodySize: 23,
            }),
            card(
              [1210, 482, 326, 440],
              "What qubits are made of, like trapped ions and superconducting circuits.",
              "",
              { id: "what-qubits-are", titleSize: 27 },
            ),
          ],
          arrows: [
            arrow("qubits", "in-one-lab", "About Qubits"),
            arrow(
              "algorithms",
              "deutschjozsa-grovers-search",
              "About Algorithms",
            ),
            arrow("errors", "we-added-noise", "About Errors"),
            arrow("real-machines", "what-qubits-are", "About Real machines"),
            arrow("qubits", "algorithms", "From Qubits to Algorithms"),
            arrow("algorithms", "errors", "From Algorithms to Errors"),
            arrow("errors", "real-machines", "From Errors to Real machines"),
          ],
        },
        {
          title: "Fixing errors",
          width: 1160,
          items: [
            title(
              [64, 64, 1032],
              36,
              "Real qubits make mistakes, so the last project stores one qubit across seven.",
            ),
            ...QUBITS,
            text([245, 510, 170], 24, "one logical qubit", {
              style: "title",
              centered: true,
            }),
            text([64, 860, 532], 23, "Here qubit 3 has an error.", {
              centered: true,
            }),
            card(
              [676, 232, 420, 180],
              "Check groups",
              "The checks don't read the data",
              { id: "check-groups", titleSize: 29, bodySize: 23 },
            ),
            card(
              [676, 487, 420, 180],
              "Find the bad one",
              "Each error gives its own pattern",
              { id: "find-the-bad", fill: "sun", titleSize: 29, bodySize: 23 },
            ),
            card(
              [676, 742, 420, 180],
              "Fix it",
              "The other six are untouched",
              { id: "fix-it", titleSize: 29, bodySize: 23 },
            ),
          ],
          arrows: [
            arrow("check-groups", "find-the-bad", "then"),
            arrow("find-the-bad", "fix-it", "then"),
          ],
        },
      ],
    },
  ],
};
