import { arrow, art, band, card, note, title } from "./items";
import type { BoardSpec } from "./types";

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
              "Complex vectors, in plain Python",
              { titleSize: 31, bodySize: 22 },
            ),
            card([660, 112, 332, 110], "State vector", "|ψ⟩ = α|0⟩ + β|1⟩", {
              bodySize: 20,
              id: "a-state",
              titleSize: 27,
              centered: true,
            }),
            card([1052, 112, 332, 110], "H gate", "a 2x2 unitary matrix", {
              bodySize: 20,
              id: "a-gate",
              fill: "sun",
              titleSize: 27,
              centered: true,
            }),
            card(
              [1444, 112, 332, 110],
              "Superposition",
              "H|0⟩ = (|0⟩ + |1⟩) / √2",
              {
                bodySize: 20,
                id: "the-new-state",
                titleSize: 27,
                centered: true,
              },
            ),
            band([64, 298, 1752, 206]),
            card(
              [96, 326, 460, 150],
              "A simulator",
              "A small quantum computer, in NumPy",
              { fill: "sun", titleSize: 31, bodySize: 22 },
            ),
            card([660, 346, 332, 110], "Circuit", "H, X, Z, T, CNOT, SWAP...", {
              bodySize: 20,
              id: "a-circuit",
              titleSize: 27,
              centered: true,
            }),
            card(
              [1052, 346, 332, 110],
              "Amplitudes",
              "2ⁿ of them for n qubits",
              {
                bodySize: 20,
                id: "every-amplitude",
                fill: "sun",
                titleSize: 27,
                centered: true,
              },
            ),
            card([1444, 346, 332, 110], "Measurement", "odds = |amplitude|²", {
              bodySize: 20,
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
            card([660, 580, 332, 110], "Oracle", "marks the groups that fit", {
              bodySize: 20,
              id: "the-rules",
              titleSize: 27,
              centered: true,
            }),
            card(
              [1052, 580, 332, 110],
              "Diffuser",
              "amplifies the marked ones",
              {
                bodySize: 20,
                id: "grovers-search",
                fill: "sun",
                titleSize: 27,
                centered: true,
              },
            ),
            card([1444, 580, 332, 110], "Measurement", "a group that fits", {
              bodySize: 20,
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
            card([660, 814, 332, 110], "Logical qubit", "stored across seven", {
              bodySize: 20,
              id: "one-qubit",
              titleSize: 27,
              centered: true,
            }),
            card(
              [1052, 814, 332, 110],
              "Syndrome",
              "ancillas locate the error",
              {
                bodySize: 20,
                id: "stored-across-seven",
                fill: "sun",
                titleSize: 27,
                centered: true,
              },
            ),
            card(
              [1444, 814, 332, 110],
              "Correction",
              "an X or Z gate undoes it",
              {
                bodySize: 20,
                id: "errors-get-fixed",
                titleSize: 27,
                centered: true,
              },
            ),
          ],
          arrows: [
            arrow("a-state", "a-gate", "From State vector to H gate"),
            arrow("a-gate", "the-new-state", "From H gate to Superposition"),
            arrow("a-circuit", "every-amplitude", "From Circuit to Amplitudes"),
            arrow(
              "every-amplitude",
              "a-measurement",
              "From Amplitudes to Measurement",
            ),
            arrow("the-rules", "grovers-search", "From Oracle to Diffuser"),
            arrow(
              "grovers-search",
              "a-group-that",
              "From Diffuser to Measurement",
            ),
            arrow(
              "one-qubit",
              "stored-across-seven",
              "From Logical qubit to Syndrome",
            ),
            arrow(
              "stored-across-seven",
              "errors-get-fixed",
              "From Syndrome to Correction",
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
          title: "What a circuit looks like",
          width: 1160,
          items: [
            title(
              [64, 64, 1032],
              36,
              "The Deutsch-Jozsa algorithm, the way Qiskit draws it.",
            ),
            art(
              [64, 180, 1032, 510],
              "quantum-circuit",
              "A quantum circuit with three qubits and an ancilla: X and H gates, an oracle made of three CNOT gates, H gates again, then three measurements",
            ),
            card(
              [64, 730, 328, 206],
              "One line per qubit",
              "Time goes left to right, and each box is a gate",
              { titleSize: 27, bodySize: 21 },
            ),
            card(
              [416, 730, 328, 206],
              "The ancilla",
              "A helper qubit. X and H get it ready for the oracle",
              { fill: "sun", titleSize: 27, bodySize: 21 },
            ),
            card(
              [768, 730, 328, 206],
              "The answer",
              "000 means constant. This one gives 111, so it's balanced",
              { titleSize: 27, bodySize: 21 },
            ),
          ],
        },
      ],
    },
  ],
};
