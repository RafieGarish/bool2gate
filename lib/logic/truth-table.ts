import { LogicIssue } from "./errors";
import { evaluateExpr, evaluateGate } from "./evaluate";
import type { Bit, Expression, Netlist, Ref } from "./types";

export interface TruthRow {
  inputs: Bit[];
  gates: Bit[];
  output: Bit;
}

export function truthTable(expression: Expression, netlist: Netlist): TruthRow[] {
  const gateIndex = new Map(netlist.gates.map((gate, index) => [gate.id, index]));

  return Array.from({ length: 2 ** expression.variables.length }, (_, row) => {
    const inputs = expression.variables.map((_, column) => ((row >> (expression.variables.length - column - 1)) & 1) as Bit);
    const values = Object.fromEntries(expression.variables.map((variable, index) => [variable, inputs[index]]));
    const gates: Bit[] = [];
    function value(ref: Ref): Bit {
      if (ref.kind === "input") return values[ref.name];
      if (ref.kind === "const") return ref.value;
      return gates[gateIndex.get(ref.id)!];
    }
    for (const gate of netlist.gates) gates.push(evaluateGate(gate.type, gate.inputs.map(value)));
    const output = evaluateExpr(expression.ast, values);
    if (value(netlist.output.source) !== output) throw new LogicIssue("internal", 0, 0);
    return { inputs, gates, output };
  });
}
