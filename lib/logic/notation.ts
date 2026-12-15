import type { Expr, Notation } from "./types";

export function formatExpression(expr: Expr, notation: Notation): string {
  if (expr.type === "var") return expr.name;
  if (expr.type === "const") return String(expr.value);
  if (expr.type === "not") {
    const arg = formatExpression(expr.arg, notation);
    if (notation === "logic") return `¬${arg}`;
    if (notation === "overbar") return Array.from(arg).map((char) => `${char}\u0305`).join("");
    return `${arg}'`;
  }

  const operator = {
    and: notation === "logic" ? " ∧ " : " · ", or: notation === "logic" ? " ∨ " : " + ",
    xor: " ⊕ ", nand: " ⊼ ", nor: " ⊽ ", xnor: " ⊙ ",
  }[expr.type];
  return `(${expr.args.map((arg) => formatExpression(arg, notation)).join(operator)})`;
}
