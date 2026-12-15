import { layoutCircuit } from "../layout/routing";
import type { Layout } from "../layout/types";
import { LogicIssue } from "./errors";
import { buildNetlist } from "./netlist";
import { groupLectureExample, normalize } from "./normalize";
import { parse } from "./parser";
import { truthTable, type TruthRow } from "./truth-table";
import type { BuildOptions, Expr, Netlist } from "./types";

export interface Circuit {
  source: string;
  ast: Expr;
  netlist: Netlist;
  layout: Layout;
  rows: TruthRow[];
}

export type Compilation = { kind: "valid"; circuit: Circuit } | { kind: "empty" } | { kind: "invalid"; issue: LogicIssue };

export function compile(source: string, options: BuildOptions): Compilation {
  if (!source.trim()) return { kind: "empty" };

  try {
    const expression = parse(source);
    const ast = groupLectureExample(normalize(expression.ast));
    const netlist = buildNetlist({ ...expression, ast }, options, source.length);
    const rows = truthTable(expression, netlist);
    return { kind: "valid", circuit: { source, ast, netlist, layout: layoutCircuit(netlist), rows } };
  } catch (error) {
    if (error instanceof LogicIssue) return { kind: "invalid", issue: error };
    throw error;
  }
}
