import type { Bit, Expr, GateType } from "./types";

function invert(value: Bit): Bit {
  return value === 0 ? 1 : 0;
}

export function evaluateExpr(expr: Expr, inputs: Record<string, Bit>): Bit {
  switch (expr.type) {
    case "var": return inputs[expr.name];
    case "const": return expr.value;
    case "not": return invert(evaluateExpr(expr.arg, inputs));
    case "and": return expr.args.every((arg) => evaluateExpr(arg, inputs) === 1) ? 1 : 0;
    case "or": return expr.args.some((arg) => evaluateExpr(arg, inputs) === 1) ? 1 : 0;
    case "xor": return (expr.args.reduce((sum, arg) => sum + evaluateExpr(arg, inputs), 0) % 2) as Bit;
    case "nand": return invert(evaluateExpr({ ...expr, type: "and" }, inputs));
    case "nor": return invert(evaluateExpr({ ...expr, type: "or" }, inputs));
    case "xnor": return invert(evaluateExpr({ ...expr, type: "xor" }, inputs));
  }
}

export function evaluateGate(type: GateType, inputs: Bit[]): Bit {
  switch (type) {
    case "NOT": return invert(inputs[0]);
    case "AND": return (inputs.includes(0) ? 0 : 1);
    case "OR": return (inputs.includes(1) ? 1 : 0);
    case "XOR": return (inputs.reduce<number>((value, input) => value ^ input, 0)) as Bit;
    case "NAND": return invert(evaluateGate("AND", inputs));
    case "NOR": return invert(evaluateGate("OR", inputs));
    case "XNOR": return invert(evaluateGate("XOR", inputs));
  }
}
