import fc from "fast-check";
import { expect, it } from "vitest";
import { gateWidth } from "../../lib/layout/types";
import { compile } from "../../lib/logic/compile";
import { defaultSource } from "../../lib/logic/examples";
import { defaultOptions } from "../../lib/logic/types";

function expressions(depth: number): fc.Arbitrary<string> {
  const atom = fc.constantFrom("A", "B", "C", "D", "E", "F", "G", "H", "0", "1");
  if (!depth) return atom;
  const child = expressions(depth - 1);
  return fc.oneof(atom, child.map((value) => `!(${value})`),
    fc.tuple(child, fc.constantFrom("", "+", "^", "⊼", "⊽", "⊙"), child).map(([a, operator, b]) => `(${a}${operator}${b})`));
}

it("preserves truth tables across 300 generated expressions and keeps wires away from other gates", () => {
  fc.assert(fc.property(expressions(5), fc.boolean(), fc.boolean(), fc.constantFrom(2, 3, 4) as fc.Arbitrary<2 | 3 | 4>,
    (source, shareNot, mergeInverted, maxFanIn) => {
      const result = compile(source, { ...defaultOptions, shareNot, mergeInverted, maxFanIn });
      expect(result.kind).toBe("valid"); // compile compares AST and netlist for every input combination.
      if (result.kind !== "valid") return;
      const { layout } = result.circuit;
      expect(layout.gates.every(({ gate }) => gate.inputs.length <= maxFanIn)).toBe(true);
      for (const [index, gate] of layout.gates.entries()) {
        for (const other of layout.gates.slice(index + 1)) {
          if (Math.abs(other.x - gate.x) < gateWidth) expect(Math.abs(other.y - gate.y)).toBeGreaterThan((other.height + gate.height) / 2);
        }
      }
      for (const { points } of layout.wires) {
        for (const [index, [x1, y1]] of points.slice(1).entries()) {
          const [x0, y0] = points[index];
          expect(x0 === x1 || y0 === y1).toBe(true);
          expect(layout.gates.some(({ x, y, height }) => Math.max(x0, x1) > x && Math.min(x0, x1) < x + gateWidth
            && Math.max(y0, y1) > y - height / 2 && Math.min(y0, y1) < y + height / 2)).toBe(false);
        }
      }
    }), { numRuns: 300, seed: 53831 });
});

it("marks the two input branches in the default circuit", () => {
  const result = compile(defaultSource, defaultOptions);
  expect(result.kind).toBe("valid");
  if (result.kind === "valid") {
    expect(result.circuit.layout.junctions).toHaveLength(2);
    expect(result.circuit.layout.inputs.map(({ ref }) => ref)).toEqual(["A", "B", "C"].map((name) => ({ kind: "input", name })));
  }
});
