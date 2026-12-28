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
      body: "State vectors and gates, as complex vectors and matrices in plain Python.",
    },
    {
      title: "A quantum simulator",
      body: "Builds a circuit from ten kinds of gates, like H, X and CNOT, tracks the full state vector and measures with the right odds.",
    },
    {
      title: "A study group picker",
      body: "Uses Grover's search, with an oracle and a diffuser, to find a group of students that fits a set of rules.",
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
      title: "Things I learned",
      body: "This was a really good introduction to quantum computing. I learned a lot about how qubits and the math behind them work, and about the hardware it takes to run them. It's just really cool how low-level physics can create a whole new kind of computer.",
    },
  ],
  cover: {
    src: "/projects/quantum-computing/cover.webp",
    alt: "An IBM quantum computer between a qubit drawn as a sphere, a wave and an atom",
  },
  mac: {
    id: "eecs479",
    folder: "academics",
    name: "EECS 479 Quantum Computing",
    note: quantumComputingNote,
  },
};
