import { LogicIssue } from "./errors";
import { limits, type BuildOptions, type Expr, type Expression, type Gate, type GateType, type Netlist, type Ref } from "./types";

export function buildNetlist(expression: Expression, options: BuildOptions, sourceLength: number): Netlist {
  const gates: Gate[] = [];
  const sharedNot = new Map<string, Ref>();

  function add(type: GateType, inputs: Ref[]): Ref {
    if (gates.length >= limits.gates) throw new LogicIssue("gates", 0, sourceLength);
    const id = `G${gates.length + 1}`;
    gates.push({ id, type, inputs });
    return { kind: "gate", id };
  }

  function combine(args: Expr[], type: GateType, lastType = type): Ref {
    const inputs = args.map(visit);
    while (inputs.length > options.maxFanIn) {
      inputs.unshift(add(type, inputs.splice(0, options.maxFanIn)));
    }
    return add(lastType, inputs);
  }

  function visit(expr: Expr): Ref {
    switch (expr.type) {
      case "var": return { kind: "input", name: expr.name };
      case "const": return { kind: "const", value: expr.value };
      case "not": {
        const { arg } = expr;
        if (options.mergeInverted && (arg.type === "and" || arg.type === "or")) {
          return arg.type === "and" ? combine(arg.args, "AND", "NAND") : combine(arg.args, "OR", "NOR");
        }
        if (options.shareNot && arg.type === "var") {
          const existing = sharedNot.get(arg.name);
          if (existing) return existing;
          const gate = add("NOT", [visit(arg)]);
          sharedNot.set(arg.name, gate);
          return gate;
        }
        return add("NOT", [visit(arg)]);
      }
      default: return combine(expr.args, expr.type.toUpperCase() as GateType);
    }
  }

  return { inputs: expression.variables, gates, output: { name: expression.output, source: visit(expression.ast) } };
}
