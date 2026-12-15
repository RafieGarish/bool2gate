import { refKey, type Gate, type Netlist, type Ref } from "../logic/types";
import { pinOffset } from "./types";

export interface Node {
  ref: Ref;
  gate?: Gate;
  level: number;
  y: number;
  height: number;
  targets: { node: Node; pin: number }[];
}

export const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function placeNodes(netlist: Netlist) {
  const sources = new Map<string, Node>();
  const columns: Node[][] = [[]];
  const constants = new Set(netlist.gates.flatMap((gate) => gate.inputs.flatMap((ref) => ref.kind === "const" ? [ref.value] : [])));
  if (netlist.output.source.kind === "const") constants.add(netlist.output.source.value);
  const inputRefs: Ref[] = [
    ...netlist.inputs.map((name): Ref => ({ kind: "input", name })),
    ...Array.from(constants).sort().map((value): Ref => ({ kind: "const", value })),
  ];

  function insert(node: Node) {
    sources.set(refKey(node.ref), node);
    (columns[node.level] ??= []).push(node);
  }

  inputRefs.forEach((ref, i) => insert({
    ref, level: 0, y: (i - (inputRefs.length - 1) / 2) * 92, height: 30, targets: [],
  }));

  for (const gate of netlist.gates) {
    const parents = gate.inputs.map((ref) => sources.get(refKey(ref))!);
    const node: Node = {
      ref: { kind: "gate", id: gate.id }, gate, level: 1 + Math.max(...parents.map((parent) => parent.level)),
      y: mean(parents.map((parent) => parent.y)), height: Math.max(40, gate.inputs.length * 14 + 8), targets: [],
    };
    parents.forEach((parent, pin) => parent.targets.push({ node, pin }));
    insert(node);
  }

  const finalSource = sources.get(refKey(netlist.output.source))!;
  const output: Node = { ref: netlist.output.source, level: columns.length, y: finalSource.y, height: 30, targets: [] };
  finalSource.targets.push({ node: output, pin: 0 });
  columns.push([output]);

  function arrange(column: Node[], desired: (node: Node) => number) {
    const ordered = column.map((node) => ({ node, goal: desired(node) })).sort((a, b) => a.goal - b.goal);
    const placed = ordered.map(({ goal }) => goal);
    for (let i = 1; i < placed.length; i++) {
      const clearance = (ordered[i - 1].node.height + ordered[i].node.height) / 2 + 39;
      placed[i] = Math.max(placed[i], placed[i - 1] + clearance);
    }
    const shift = mean(ordered.map(({ goal }) => goal)) - mean(placed);
    ordered.forEach(({ node }, index) => { node.y = Math.round((placed[index] + shift) * 2) / 2; });
  }

  function incoming(node: Node) {
    return mean(node.gate!.inputs.map((ref) => sources.get(refKey(ref))!.y));
  }

  const gateColumns = columns.slice(1, -1);
  for (let pass = 0; pass < 2; pass++) {
    gateColumns.forEach((column) => arrange(column, incoming));
    for (const column of gateColumns.slice().reverse()) {
      arrange(column, (node) => (incoming(node) * 2 + mean(node.targets.map(({ node: target, pin }) =>
        target.y + pinOffset(target.gate?.inputs.length ?? 1, pin),
      ))) / 3);
    }
  }
  output.y = finalSource.y;
  return { columns, output };
}
