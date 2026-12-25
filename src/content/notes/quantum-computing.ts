import type { ClassNote } from "@/content/projects/types";

export const quantumComputingNote: ClassNote = {
  file: "quantum-computing.md",
  text: `# Quantum Computing

EECS 479, University of Michigan, January to April 2025

From the math behind one qubit to fixing the mistakes real quantum
computers make.

## Projects

1. **The math** - vectors and matrices with complex numbers, in plain
   Python.
2. **A quantum simulator** - builds a circuit from ten kinds of gates,
   tracks every amplitude, and measures at random with the right odds.
3. **A study group picker** - uses Grover's search to find a group that
   fits a set of rules.
4. **An error-fixing library** - stores one qubit across seven with the
   Steane code, then finds and fixes errors.

## Labs

- Find a hidden qubit by measuring it 1,024 times
- Deutsch-Jozsa: learn about a function by asking it once
- Phase estimation: ten counting qubits give pi as 3.141
- Add noise, then correct it

## Code

The course asks students not to share project code, so there's none
here.
`,
};
