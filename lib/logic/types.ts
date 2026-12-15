export type Bit = 0 | 1;
export type Operation = "and" | "or" | "xor" | "nand" | "nor" | "xnor";
export type GateType = "NOT" | Uppercase<Operation>;
export type Notation = "boolean" | "logic" | "overbar";

export type Expr =
  | { type: "const"; value: Bit }
  | { type: "var"; name: string }
  | { type: "not"; arg: Expr }
  | { type: Operation; args: Expr[] };

export interface Expression {
  ast: Expr;
  variables: string[];
  output: string;
}

export type Ref =
  | { kind: "input"; name: string }
  | { kind: "const"; value: Bit }
  | { kind: "gate"; id: string };

export interface Gate {
  id: string;
  type: GateType;
  inputs: Ref[];
}

export interface Netlist {
  inputs: string[];
  gates: Gate[];
  output: { name: string; source: Ref };
}

export interface BuildOptions {
  maxFanIn: 2 | 3 | 4;
  shareNot: boolean;
  mergeInverted: boolean;
}

export interface Options extends BuildOptions {
  notation: Notation;
  showGateLabels: boolean;
}

export const defaultOptions: Options = {
  maxFanIn: 4,
  shareNot: true,
  mergeInverted: false,
  notation: "boolean",
  showGateLabels: true,
};

export const limits = { characters: 200, variables: 8, gates: 50 };

export const gateTypes: GateType[] = ["NOT", "AND", "OR", "XOR", "NAND", "NOR", "XNOR"];

export function refLabel(ref: Ref) {
  if (ref.kind === "input") return ref.name;
  if (ref.kind === "const") return String(ref.value);
  return ref.id;
}

export function refKey(ref: Ref) {
  return `${ref.kind}:${refLabel(ref)}`;
}

export function gateCounts(gates: Gate[]) {
  const counts = new Map<GateType, number>();
  for (const gate of gates) counts.set(gate.type, (counts.get(gate.type) ?? 0) + 1);
  return gateTypes.flatMap((type) => {
    const count = counts.get(type);
    return count ? [{ type, count }] : [];
  });
}
