/** Where each wire runs: three qubits, then the ancilla. */
const WIRES = [92, 176, 260, 344];
const ANCILLA = WIRES[3];
/** The two lines at the bottom that the measurements go to. */
const CLASSICAL = 440;
const GATE = 56;

function Gate({ x, y, name }: { x: number; y: number; name: "H" | "X" }) {
  return (
    <g>
      <rect
        x={x - GATE / 2}
        y={y - GATE / 2}
        width={GATE}
        height={GATE}
        rx={10}
        strokeWidth={2}
        className={`stroke-navy ${name === "H" ? "fill-sky" : "fill-sun"}`}
      />
      <text
        x={x}
        y={y + 10}
        textAnchor="middle"
        className="fill-navy font-display text-[28px] font-bold"
      >
        {name}
      </text>
    </g>
  );
}

/** A CNOT: a dot on the control, a plus in a circle on the ancilla. */
function Cnot({ x, control }: { x: number; control: number }) {
  return (
    <g strokeWidth={3} className="stroke-navy">
      <path d={`M${x} ${control}V${ANCILLA}`} />
      <circle cx={x} cy={control} r={8} className="fill-navy" />
      <circle cx={x} cy={ANCILLA} r={22} className="fill-sun" />
      <path d={`M${x - 22} ${ANCILLA}h44M${x} ${ANCILLA - 22}v44`} />
    </g>
  );
}

/** A dial, and an arrow down to the classical bits. */
function Measure({ x, y }: { x: number; y: number }) {
  return (
    <g strokeWidth={2.5} fill="none" className="stroke-navy">
      <path d={`M${x} ${y}V${CLASSICAL - 18}`} />
      <path
        d={`M${x} ${CLASSICAL - 4}l-8 -15h16z`}
        stroke="none"
        className="fill-navy"
      />
      <rect
        x={x - GATE / 2}
        y={y - GATE / 2}
        width={GATE}
        height={GATE}
        rx={10}
        className="fill-white"
      />
      <path d={`M${x - 17} ${y + 11}a17 17 0 0 1 34 0M${x} ${y + 11}l12 -23`} />
    </g>
  );
}

const Label = ({ y, children }: { y: number; children: string }) => (
  <text
    x={150}
    y={y + 8}
    textAnchor="end"
    className="fill-navy font-display text-[23px] font-bold"
  >
    {children}
  </text>
);

/** Deutsch-Jozsa on three qubits, with an oracle that adds up their bits. */
export function QuantumCircuit() {
  return (
    <svg
      viewBox="0 0 1032 510"
      className="size-full rounded-[20px] bg-mist"
      aria-hidden="true"
    >
      <rect
        x={394}
        y={42}
        width={292}
        height={344}
        rx={18}
        strokeWidth={2}
        strokeDasharray="8 8"
        className="fill-white stroke-navy"
      />
      <text
        x={540}
        y={30}
        textAnchor="middle"
        className="fill-label text-[20px] font-semibold"
      >
        oracle
      </text>
      <g strokeWidth={2.5} className="stroke-navy">
        {WIRES.map((y) => (
          <path key={y} d={`M168 ${y}H992`} />
        ))}
        <path d={`M168 ${CLASSICAL - 3}H992M168 ${CLASSICAL + 3}H992`} />
      </g>

      <Label y={WIRES[0]}>q0</Label>
      <Label y={WIRES[1]}>q1</Label>
      <Label y={WIRES[2]}>q2</Label>
      <Label y={ANCILLA}>ancilla</Label>
      <Label y={CLASSICAL}>bits</Label>

      <Gate x={228} y={ANCILLA} name="X" />
      {WIRES.map((y) => (
        <Gate key={y} x={324} y={y} name="H" />
      ))}
      {WIRES.slice(0, 3).map((y, index) => (
        <g key={y}>
          <Cnot x={450 + index * 90} control={y} />
          <Gate x={754} y={y} name="H" />
        </g>
      ))}
      {WIRES.slice(0, 3).map((y, index) => (
        <Measure key={y} x={962 - index * 64} y={y} />
      ))}
    </svg>
  );
}
