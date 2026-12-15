import { gateWidth, pinOffset, portRadius, type Layout, type PlacedGate, type Point } from "@/lib/layout/types";
import { refLabel } from "@/lib/logic/types";

export const exportInk = {
  wire: "#273b57", gate: "#244b9a", gateFill: "#edf3ff", gateText: "#1c3d81", label: "#52617a",
  input: "#eef3ff", inputStroke: "#a5b8db", output: "#2855bd", outputText: "#ffffff", selected: "#1944a3",
};

const liveInk = Object.fromEntries(Object.entries(exportInk).map(([key, fallback]) => [key, `var(--diagram-${key}, ${fallback})`])) as typeof exportInk;
export const diagramFont = "Consolas, 'Liberation Mono', monospace";

function roundedWire(points: Point[]) {
  const [start] = points;
  let path = `M${start[0]},${start[1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const previous = points[i - 1];
    const [x, y] = points[i];
    const next = points[i + 1];
    if ((previous[0] === x && next[0] === x) || (previous[1] === y && next[1] === y)) continue;
    const radius = Math.min(5, Math.hypot(previous[0] - x, previous[1] - y) / 2, Math.hypot(next[0] - x, next[1] - y) / 2);
    const a = [x + Math.sign(previous[0] - x) * radius, y + Math.sign(previous[1] - y) * radius];
    const b = [x + Math.sign(next[0] - x) * radius, y + Math.sign(next[1] - y) * radius];
    path += `L${a[0]},${a[1]}Q${x},${y},${b[0]},${b[1]}`;
  }
  const end = points[points.length - 1];
  return `${path}L${end[0]},${end[1]}`;
}

interface GateSymbolProps {
  placed: PlacedGate;
  ink: typeof exportInk;
  selected: boolean;
  onSelect?: (id: string) => void;
}

function isCurved(type: PlacedGate["gate"]["type"]) {
  return type === "OR" || type === "XOR" || type === "NOR" || type === "XNOR";
}

function drawGate({ placed: { gate, x, y, height }, ink, selected, onSelect }: GateSymbolProps) {
  const half = height / 2;
  const bubble = gate.type === "NOT" || gate.type === "NAND" || gate.type === "NOR" || gate.type === "XNOR";
  const curved = isCurved(gate.type);
  const extraCurve = gate.type === "XOR" || gate.type === "XNOR";
  const tip = gateWidth - (bubble ? 13 : 2);
  const base = tip - 22;
  const body = gate.type === "NOT" ? `M5,${-half}L${tip},0L5,${half}Z`
    : curved ? `M8,${-half}Q${base},${-half} ${tip},0Q${base},${half} 8,${half}Q23,0 8,${-half}Z`
      : `M5,${-half}H${base}A22,${half} 0 0 1 ${base},${half}H5Z`;

  return (
    <g key={gate.id} transform={`translate(${x} ${y})`} data-gate={gate.id} data-active={selected || undefined} className="diagram-gate"
      onClick={onSelect ? () => onSelect(gate.id) : undefined}>
      {selected && <rect data-highlight="" x="-6" y={-half - 7} width={gateWidth + 12} height={height + 14} rx="8"
        fill="none" stroke={ink.selected} strokeWidth="1.7" strokeDasharray="4 3" />}
      <g stroke={ink.wire} strokeWidth="2.1" fill="none">
        {gate.inputs.map((_, index) => {
          const offset = pinOffset(gate.inputs.length, index);
          return <path key={index} d={`M0,${offset}H${curved ? 16 : 6}`} />;
        })}
        <path d={`M${tip},0H${gateWidth}`} />
      </g>
      <path d={body} stroke={ink.gate} strokeWidth="2.2" strokeLinejoin="round" fill={ink.gateFill} />
      {extraCurve && <path d={`M1,${-half}Q16,0 1,${half}`} stroke={ink.gate} strokeWidth="2" fill="none" />}
      {bubble && <circle cx={tip + 5} cy="0" r="4.5" stroke={ink.gate} strokeWidth="2.2" fill={ink.gateFill} />}
    </g>
  );
}

interface DrawingProps {
  layout: Layout;
  selected?: string | null;
  onGateSelect?: (id: string) => void;
  ink?: typeof exportInk;
}

export function drawCircuit({ layout, selected, onGateSelect, ink = liveInk }: DrawingProps) {
  return [
      <g key="wires" fill="none" stroke={ink.wire} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        {layout.wires.map(({ points }, index) => <path d={roundedWire(points)} key={index} />)}
      </g>,
      <g key="junctions" fill={ink.wire}>
        {layout.junctions.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3.8" />)}
      </g>,
      ...layout.gates.map((placed) => drawGate({ placed, ink, selected: selected === placed.gate.id, onSelect: onGateSelect })),
      <g key="ports">
        {layout.inputs.map(({ ref, x, y }) => (
          <g key={`${ref.kind}:${refLabel(ref)}`} transform={`translate(${x} ${y})`}>
            <rect x={-portRadius} y={-portRadius} width={portRadius * 2} height={portRadius * 2} rx="7" fill={ink.input} stroke={ink.inputStroke} strokeWidth="1.25" />
          </g>
        ))}
        <g transform={`translate(${layout.output.x} ${layout.output.y})`}>
          <rect y={-portRadius} width={portRadius * 2} height={portRadius * 2} rx="7" fill={ink.output} />
        </g>
      </g>,
  ];
}

interface Label {
  id: string;
  text: string;
  x: number;
  y: number;
  size: number;
  color: "gateText" | "label" | "outputText";
}

export function circuitLabels(layout: Layout, showGateIds: boolean): Label[] {
  const labels: Label[] = layout.inputs.map(({ ref, x, y }) => ({
    id: `input-${refLabel(ref)}`, text: refLabel(ref), x, y, size: 14, color: "gateText",
  }));
  for (const { gate, x, y, height } of layout.gates) {
    const center = gate.type === "NOT" ? 21 : isCurved(gate.type) ? 33 : gate.type === "NAND" ? 26 : 37;
    labels.push({ id: `${gate.id}-type`, text: gate.type, x: x + center, y, size: gate.type.length > 3 ? 8.6 : 10.5, color: "gateText" });
    if (showGateIds) labels.push({ id: gate.id, text: gate.id, x: x + 29, y: y + height / 2 + 12, size: 10.5, color: "label" });
  }
  labels.push({ id: "output", text: layout.output.name, x: layout.output.x + portRadius, y: layout.output.y, size: 14, color: "outputText" });
  return labels;
}

export function CircuitLabels({ layout, showGateIds }: { layout: Layout; showGateIds: boolean }) {
  return <g fontFamily={diagramFont} fontWeight="700" textAnchor="middle" pointerEvents="none">
    {circuitLabels(layout, showGateIds).map(({ id, text, x, y, size, color }) => (
      <text key={id} x={x} y={y + size * 0.34} fontSize={size} fill={liveInk[color]}>{text}</text>
    ))}
  </g>;
}
