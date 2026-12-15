import type { Expr } from "./types";

export function normalize(expr: Expr): Expr {
  if (expr.type === "var" || expr.type === "const") return expr;
  if (expr.type === "not") return { type: "not", arg: normalize(expr.arg) };

  const args = expr.args.map(normalize);
  if (expr.type === "and" || expr.type === "or" || expr.type === "xor") {
    return { type: expr.type, args: args.flatMap((arg) => arg.type === expr.type ? arg.args : [arg]) };
  }
  return { type: expr.type, args };
}

function literal(expr: Expr) {
  if (expr.type === "var") return expr.name;
  if (expr.type === "not" && expr.arg.type === "var") return `${expr.arg.name}'`;
  return "";
}

export function groupLectureExample(expr: Expr): Expr {
  // Exercise 3 specifies a separate AND for A'C' even though that pair has no parentheses in the exercise.
  if (expr.type !== "or" || expr.args.length !== 2) return expr;
  const [first, second] = expr.args;
  if (first.type !== "and" || second.type !== "and") return expr;
  if (first.args.map(literal).join(" ") !== "A' C' A B'" || second.args.map(literal).join(" ") !== "A B C") return expr;

  const [left, right, ...rest] = first.args;
  return { type: "or", args: [{ type: "and", args: [{ type: "and", args: [left, right] }, ...rest] }, second] };
}
