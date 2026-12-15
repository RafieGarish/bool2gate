import { LogicIssue } from "./errors";
import { tokenize, type Token } from "./tokenizer";
import { limits, type Bit, type Expr, type Expression, type Operation } from "./types";

const priority: Partial<Record<Token["kind"], number>> = {
  or: 1, nor: 1, xor: 2, xnor: 2, and: 3, nand: 3,
};
const brackets: Record<string, string> = { "(": ")", "[": "]", "{": "}" };

export function parse(source: string): Expression {
  const tokens = tokenize(source);
  const variables = new Set<string>();
  let cursor = 0;
  let output = "Q";

  if (tokens[0].kind === "var" && tokens[1]?.kind === "equals") {
    output = tokens[0].text;
    cursor = 2;
  }
  const invalidAssignment = tokens.slice(cursor).find((token) => token.kind === "equals");
  if (invalidAssignment) {
    throw new LogicIssue("assignment", invalidAssignment.start, invalidAssignment.end);
  }

  function prefix(previous?: Token): Expr {
    const token = tokens[cursor++];
    if (token.kind === "prefix") return { type: "not", arg: prefix(token) };

    let expr: Expr;
    switch (token.kind) {
      case "var":
        variables.add(token.text);
        if (variables.size > limits.variables) throw new LogicIssue("variables", token.start, token.end);
        expr = { type: "var", name: token.text };
        break;
      case "const":
        expr = { type: "const", value: Number(token.text) as Bit };
        break;
      case "open": {
        const expected = brackets[token.text];
        if (tokens[cursor].kind === "eof") throw new LogicIssue("open", token.start, token.end, token.text);
        if (tokens[cursor].text === expected) {
          throw new LogicIssue("emptyGroup", token.start, tokens[cursor].end);
        }
        if (tokens[cursor].kind === "close") {
          const close = tokens[cursor];
          throw new LogicIssue("mismatch", close.start, close.end, close.text, expected);
        }
        expr = binary(1);
        const close = tokens[cursor];
        if (close.kind !== "close") throw new LogicIssue("open", token.start, token.end, token.text);
        if (close.text !== expected) throw new LogicIssue("mismatch", close.start, close.end, close.text, expected);
        cursor++;
        break;
      }
      default:
        if (token.kind === "eof") {
          throw new LogicIssue("end", token.start, token.end, previous?.text ?? (output !== "Q" || cursor > 1 ? "=" : ""));
        }
        if (previous && priority[token.kind]) {
          throw new LogicIssue("consecutive", token.start, token.end, token.text);
        }
        if (token.kind === "close" && !previous) {
          throw new LogicIssue("close", token.start, token.end, token.text);
        }
        throw new LogicIssue("operand", token.start, token.end, token.text);
    }

    while (tokens[cursor].kind === "postfix") {
      cursor++;
      expr = { type: "not", arg: expr };
    }
    return expr;
  }

  function binary(minimum: number, previous?: Token): Expr {
    let left = prefix(previous);
    while (true) {
      const operator = tokens[cursor];
      const rank = priority[operator.kind] ?? 0;
      if (rank < minimum) return left;
      cursor++;
      left = { type: operator.kind as Operation, args: [left, binary(rank + 1, operator)] };
    }
  }

  const ast = binary(1);
  const rest = tokens[cursor];
  if (rest.kind !== "eof") throw new LogicIssue("close", rest.start, rest.end, rest.text);
  return { ast, output, variables: Array.from(variables).sort() };
}
