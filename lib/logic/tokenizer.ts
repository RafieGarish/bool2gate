import { LogicIssue } from "./errors";
import { limits, type Operation } from "./types";

type TokenKind = Operation | "var" | "const" | "prefix" | "postfix" | "open" | "close" | "equals" | "eof";

export interface Token {
  kind: TokenKind;
  text: string;
  start: number;
  end: number;
}

const aliases: Record<string, TokenKind> = {
  ".": "and", "*": "and", "·": "and", "∧": "and", "&": "and",
  "+": "or", "∨": "or", "|": "or",
  "⊕": "xor", "^": "xor", "⊼": "nand", "↑": "nand", "⊽": "nor", "↓": "nor", "⊙": "xnor",
  "'": "postfix", "‘": "postfix", "’": "postfix", "′": "postfix", "\u0305": "postfix", "\u0304": "postfix",
  "!": "prefix", "~": "prefix", "¬": "prefix",
  "(": "open", "[": "open", "{": "open", ")": "close", "]": "close", "}": "close", "=": "equals",
};

const endsOperand = new Set<TokenKind>(["var", "const", "close", "postfix"]);
const beginsOperand = new Set<TokenKind>(["var", "const", "open", "prefix"]);
const letter = /^[A-Za-z]$/;
const wordOperator = /^(AND|OR|XOR|NAND|NOR|XNOR)(?![A-Za-z])/i;

export function tokenize(source: string): Token[] {
  if (source.length > limits.characters) {
    throw new LogicIssue("length", limits.characters, source.length);
  }

  const tokens: Token[] = [];
  function push(token: Token) {
    const previous = tokens.at(-1);
    if (previous && endsOperand.has(previous.kind) && beginsOperand.has(token.kind)) {
      tokens.push({ kind: "and", text: "·", start: previous.end, end: previous.end });
    }
    tokens.push(token);
  }

  for (let start = 0; start < source.length;) {
    const char = String.fromCodePoint(source.codePointAt(start)!);
    const end = start + char.length;
    const word = !letter.test(source[start - 1] ?? "") && source.slice(start).match(wordOperator)?.[0];
    if (/^\s$/u.test(char)) {
      start = end;
      continue;
    }
    if (word) {
      push({ kind: word.toLowerCase() as Operation, text: word, start, end: start + word.length });
      start += word.length;
      continue;
    }

    const decomposed = char.normalize("NFD");
    if (letter.test(char)) {
      push({ kind: "var", text: char.toUpperCase(), start, end });
    } else if (/^[A-Za-z][\u0304\u0305]$/.test(decomposed)) {
      push({ kind: "var", text: decomposed[0].toUpperCase(), start, end });
      push({ kind: "postfix", text: "'", start, end });
    } else if (char === "0" || char === "1") {
      push({ kind: "const", text: char, start, end });
    } else if (aliases[char]) {
      push({ kind: aliases[char], text: char, start, end });
    } else {
      throw new LogicIssue("character", start, end, char);
    }
    start = end;
  }

  tokens.push({ kind: "eof", text: "", start: source.length, end: source.length });
  return tokens;
}
