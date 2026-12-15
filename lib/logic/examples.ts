export const examples = [
  { number: 1, source: "Q = A'B + AB' + B'C" },
  { number: 2, source: "Q = (B' + C)A" },
  { number: 3, source: "Q = A'C'AB' + ABC" },
  { number: 4, source: "Q = A(B'C' + BC)" },
  { number: 5, source: "Q = XY'Z + XY'Z'" },
] as const;

export const defaultSource = examples[3].source;
