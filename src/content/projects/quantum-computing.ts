import { quantumComputingNote } from "@/content/notes/quantum-computing";
import type { Project } from "./types";

export const quantumComputing: Project = {
  slug: "quantum-computing",
  title: "Quantum computing",
  type: "academics",
  year: "2025",
  summary:
    "A semester of quantum computing: four projects and weekly labs, from the basic math to fixing errors.",
  tags: ["Python", "NumPy", "Qiskit"],
  facts: {
    role: "Student, projects on my own",
    when: "Jan to Apr 2025",
    with: "EECS 479, University of Michigan",
    builtWith: "Python, NumPy, Qiskit",
  },
  parts: [
    {
      title: "The math",
      body: "Vectors and matrices with complex numbers, written in plain Python.",
    },
    {
      title: "A quantum simulator",
      body: "Builds a circuit from ten kinds of gates, tracks every amplitude and measures at random with the right odds.",
    },
    {
      title: "A study group picker",
      body: "Uses Grover's search to find a group of students that fits a set of rules.",
    },
    {
      title: "An error-fixing library",
      body: "Stores one qubit across seven with the Steane code, then finds and fixes errors.",
    },
  ],
  sections: [
    {
      title: "What it was",
      body: "EECS 479 is an introduction to quantum computing. It starts with the math behind a single qubit, moves on to algorithms, and ends with the error correction that real machines need.",
    },
    {
      title: "What I did",
      body: "I did all four projects on my own, in Python. The first two don't use a quantum library, so I wrote the vectors, the gates and the measurement myself before moving to Qiskit. The labs covered the topics in between: finding a hidden qubit by measuring it 1,024 times, the Deutsch-Jozsa algorithm, phase estimation, and adding noise to see if a code could correct it.",
    },
    {
      title: "How it turned out",
      body: "The simulator measures with the right odds, the picker finds a group that fits the rules, and the library finds and fixes any single-qubit error. In one lab, phase estimation with ten counting qubits gave pi as 3.141. The course asks students not to share project code, so there's none here.",
    },
  ],
  cover: {
    src: "/projects/quantum-computing/cover.webp",
    alt: "Four stacked projects: math, a simulator, a search and fixing errors",
  },
  mac: {
    id: "eecs479",
    folder: "academics",
    name: "EECS 479 Quantum Computing",
    note: quantumComputingNote,
  },
};
