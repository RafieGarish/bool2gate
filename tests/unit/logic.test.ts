import { describe, expect, it } from "vitest";
import { compile } from "../../lib/logic/compile";
import { LogicIssue, type IssueCode } from "../../lib/logic/errors";
import { examples } from "../../lib/logic/examples";
import { formatExpression } from "../../lib/logic/notation";
import { parse } from "../../lib/logic/parser";
import { truthTable } from "../../lib/logic/truth-table";
import { defaultOptions, gateCounts, type Options } from "../../lib/logic/types";
import { readState, writeState } from "../../lib/url-state";

function valid(source: string, changes: Partial<Options> = {}) {
  const result = compile(source, { ...defaultOptions, ...changes });
  if (result.kind !== "valid") throw new Error(`Expected a valid circuit for ${source}`);
  return result.circuit;
}

describe("lecture acceptance", () => {
  const counts = [
    [["NOT", 2], ["AND", 3], ["OR", 1]], [["NOT", 1], ["AND", 1], ["OR", 1]],
    [["NOT", 3], ["AND", 3], ["OR", 1]], [["NOT", 2], ["AND", 3], ["OR", 1]], [["NOT", 2], ["AND", 2], ["OR", 1]],
  ];

  it.each(examples)("builds the gate counts and truth table for exercise $number", ({ number, source }) => {
    const { netlist, rows } = valid(source);
    expect(gateCounts(netlist.gates).map(({ type, count }) => [type, count])).toEqual(counts[number - 1]);
    expect(rows.map((row) => row.output).join("")).toBe(["01111100", "00001101", "00000001", "00001001", "00001100"][number - 1]);
    if (number === 3) expect(netlist.gates.filter((gate) => gate.type === "AND").map((gate) => gate.inputs.length)).toEqual([2, 3, 3]);
  });

  it.each([ ["Z=XY", "0001"], ["Z=X+Y", "0111"], ["Z=X'", "10"] ])("generates the expected truth table for %s", (source, expected) => {
    const { netlist, rows } = valid(source);
    expect(netlist.output.name).toBe("Z");
    expect(rows.map((row) => row.output).join("")).toBe(expected);
  });
});

describe("syntax and gate options", () => {
  it.each([".", "*", "·", "∧", "&", " AND ", ""]) ("accepts AND alias %j", (operator) => {
    expect(valid(`f=a${operator}b`).rows.map((row) => row.output)).toEqual([0, 0, 0, 1]);
  });

  it.each(["+", "∨", "|", " OR "]) ("accepts OR alias %j", (operator) => {
    expect(valid(`A${operator}B`).rows.map((row) => row.output)).toEqual([0, 1, 1, 1]);
  });

  it.each(["A'", "A‘", "A’", "A′", "A̅", "Ā", "Ā", "!A", "~A", "¬A"]) ("accepts NOT notation %j", (source) => {
    expect(valid(source).rows.map((row) => row.output)).toEqual([1, 0]);
  });

  it.each([
    ["A^B", "0110", "XOR"], ["A XOR B", "0110", "XOR"], ["A⊕B", "0110", "XOR"],
    ["A NAND B", "1110", "NAND"], ["A⊼B", "1110", "NAND"], ["A↑B", "1110", "NAND"],
    ["A NOR B", "1000", "NOR"], ["A⊽B", "1000", "NOR"], ["A↓B", "1000", "NOR"],
    ["A XNOR B", "1001", "XNOR"], ["A⊙B", "1001", "XNOR"],
  ])("implements %s as %s (%s)", (source, expected, type) => {
    const circuit = valid(source);
    expect(circuit.netlist.gates.map((gate) => gate.type)).toEqual([type]);
    expect(circuit.rows.map((row) => row.output).join("")).toBe(expected);
  });

  it("applies precedence, grouping, and implicit AND at each operand boundary", () => {
    expect(formatExpression(parse("A + B ^ C!D'").ast, "logic")).toBe("(A ∨ (B ⊕ (C ∧ ¬¬D)))");
    expect(valid("{A[B](C)D′}1").rows.map((row) => row.output)).toEqual(valid("A.B.C.¬D.1").rows.map((row) => row.output));
    expect(valid("(A+B)(A+C)").rows.length).toBe(8);
    expect(valid("R=A").netlist.gates).toHaveLength(0);
    expect(valid("R=1").rows).toEqual([{ inputs: [], gates: [], output: 1 }]);
    expect(valid("R=0").layout.inputs[0].ref).toEqual({ kind: "const", value: 0 });
    expect(valid("H+G+F+E+D+C+B+A").rows).toHaveLength(256);
  });

  it("reuses NOT by default and keeps repeated product terms distinct", () => {
    const source = "A'B + A'B";
    expect(valid(source).netlist.gates.map((gate) => gate.type)).toEqual(["NOT", "AND", "AND", "OR"]);
    expect(valid(source, { shareNot: false }).netlist.gates.map((gate) => gate.type)).toEqual(["NOT", "AND", "NOT", "AND", "OR"]);
  });

  it("cascades operations left to right and can merge an inverted final gate", () => {
    expect(valid("ABCD").netlist.gates[0].inputs).toHaveLength(4);
    const gates = valid("(ABCDE)'", { maxFanIn: 2, mergeInverted: true }).netlist.gates;
    expect(gates.map((gate) => gate.type)).toEqual(["AND", "AND", "AND", "NAND"]);
    expect(gates[1].inputs).toEqual([{ kind: "gate", id: "G1" }, { kind: "input", name: "C" }]);
    expect(valid("(A+B)'").netlist.gates.map((gate) => gate.type)).toEqual(["OR", "NOT"]);
    expect(valid("(A+B)'", { mergeInverted: true }).netlist.gates.map((gate) => gate.type)).toEqual(["NOR"]);
  });

  it("formats Boolean, propositional, and overbar notations", () => {
    const ast = valid("A(B'+C)").ast;
    expect(formatExpression(ast, "boolean")).toBe("(A · (B' + C))");
    expect(formatExpression(ast, "logic")).toBe("(A ∧ (¬B ∨ C))");
    expect(formatExpression(ast, "overbar")).toBe("(A · (B̅ + C))");
  });

  it("detects a netlist that changes the truth table", () => {
    const circuit = valid("A+B");
    circuit.netlist.gates[0].type = "AND";
    expect(() => truthTable(parse("A+B"), circuit.netlist)).toThrow(LogicIssue);
  });
});

describe("diagnostics", () => {
  it.each<[string, IssueCode, number]>([
    ["A#B", "character", 1], ["A😀B", "character", 1], ["A++B", "consecutive", 2], ["A+", "end", 2], ["Q=", "end", 2],
    ["(A", "open", 0], ["(", "open", 0], ["A)", "close", 1], [")", "close", 0], ["{A]", "mismatch", 2], ["(]", "mismatch", 1],
    ["[]", "emptyGroup", 0], ["A+)", "operand", 2], ["AB=C", "assignment", 2], ["ABCDEFGHI", "variables", 8],
    ["A".repeat(201), "length", 200], [`${"!".repeat(51)}A`, "gates", 0],
  ])("reports the position in %j", (source, code, start) => {
    const result = compile(source, defaultOptions);
    expect(result).toMatchObject({ kind: "invalid", issue: { code, start } });
  });

  it("accepts an empty editor", () => expect(compile("  ", defaultOptions)).toEqual({ kind: "empty" }));
});

it("round trips source, notation and options without replacing other query data", () => {
  const state = { source: "P=¬A ∨ B", options: { ...defaultOptions, notation: "logic", maxFanIn: 2, shareNot: false, mergeInverted: true, showGateLabels: false } } as const;
  const params = writeState(new URLSearchParams("keep=1"), state, true);
  expect(readState(params)).toEqual(state);
  expect(params.get("keep")).toBe("1");
  expect(readState(new URLSearchParams("f=&n=invalid&o=invalid")).source).toBe("");
});
