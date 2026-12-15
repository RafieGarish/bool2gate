import type { Gate, Ref } from "../logic/types";

export type Point = [number, number];

export interface PlacedGate {
  gate: Gate;
  x: number;
  y: number;
  height: number;
}

export interface Wire {
  source: Ref;
  points: Point[];
}

export interface Layout {
  width: number;
  height: number;
  inputs: { ref: Ref; x: number; y: number }[];
  output: { x: number; y: number; name: string };
  gates: PlacedGate[];
  wires: Wire[];
  junctions: Point[];
}

export const gateWidth = 64;
export const portRadius = 15;

export function pinOffset(count: number, index: number) {
  return (index - (count - 1) / 2) * 13;
}
