import { gateWidth, pinOffset, portRadius, type Layout, type Point } from "./types";
import { placeNodes, type Node } from "./placement";
import type { Netlist } from "../logic/types";

interface Track {
  values: number[];
  index: number;
}

interface Destination {
  level: number;
  pins: number[];
  track: Track;
}

interface Route {
  node: Node;
  trunk: Track;
  nearby: number[];
  rail: number;
  distant: Destination[];
}

function chooseRail(node: Node, lastLevel: number, columns: Node[][], reserved: { y: number; from: number; to: number }[]) {
  const obstacles = columns.slice(node.level + 1, lastLevel).flat().map((gate) => ({
    top: gate.y - gate.height / 2 - 9,
    bottom: gate.y + gate.height / 2 + 29,
  }));
  const free = (y: number) => obstacles.every(({ top, bottom }) => y < top || y > bottom)
    && reserved.every((rail) => rail.to <= node.level || rail.from >= lastLevel || Math.abs(rail.y - y) >= 8);

  for (let distance = 0; ; distance += 8) {
    if (free(node.y - distance)) return node.y - distance;
    if (free(node.y + distance)) return node.y + distance;
  }
}

function addTrack(column: Track[], values: number[]): Track {
  const track = { values, index: 0 };
  column.push(track);
  return track;
}

function allocateTracks(tracks: Track[]) {
  const ends: number[] = [];
  const ranges = tracks.map((track) => ({ track, first: Math.min(...track.values), last: Math.max(...track.values) }));
  ranges.sort((a, b) => a.first - b.first || b.last - a.last);
  for (const { track, first, last } of ranges) {
    const reuse = ends.findIndex((end) => end + 7 < first);
    track.index = reuse < 0 ? ends.length : reuse;
    ends[track.index] = last;
  }
  return ends.length;
}

function wirePaths(segments: [Point, Point][]) {
  const graph = new Map<string, { point: Point; neighbors: string[] }>();
  for (const [a, b] of segments) {
    const keys = [String(a), String(b)];
    if (keys[0] === keys[1]) continue;
    [a, b].forEach((point, i) => {
      const node = graph.get(keys[i]) ?? { point, neighbors: [] };
      if (!node.neighbors.includes(keys[1 - i])) node.neighbors.push(keys[1 - i]);
      graph.set(keys[i], node);
    });
  }

  const visited = new Set<string>();
  const paths: Point[][] = [];
  const junctions: Point[] = [];
  for (const [key, origin] of graph) {
    if (origin.neighbors.length === 2) continue;
    if (origin.neighbors.length > 2) junctions.push(origin.point);

    for (const neighbor of origin.neighbors) {
      let previous = key;
      let current = neighbor;
      const path = [origin.point];
      while (!visited.has(`${previous}:${current}`)) {
        visited.add(`${previous}:${current}`);
        visited.add(`${current}:${previous}`);
        const node = graph.get(current)!;
        path.push(node.point);
        if (node.neighbors.length !== 2) break;
        const next = node.neighbors.find((candidate) => candidate !== previous)!;
        previous = current;
        current = next;
      }
      if (path.length > 1) paths.push(path);
    }
  }
  return { paths, junctions };
}

export function layoutCircuit(netlist: Netlist): Layout {
  const { columns, output } = placeNodes(netlist);
  const gapTracks: Track[][] = columns.slice(0, -1).map(() => []);
  const reserved: { y: number; from: number; to: number }[] = [];
  const routes: Route[] = [];

  for (const node of columns.slice(0, -1).flat()) {
    const byLevel = new Map<number, number[]>();
    for (const { node: dest, pin } of node.targets) {
      const pins = byLevel.get(dest.level) ?? [];
      pins.push(dest.y + pinOffset(dest.gate?.inputs.length ?? 1, pin));
      byLevel.set(dest.level, pins);
    }
    const adjacentLevel = node.level + 1;
    const nearby = byLevel.get(adjacentLevel) ?? [];
    const distantLevels = Array.from(byLevel.keys()).filter((level) => level > adjacentLevel).sort((a, b) => a - b);
    const last = distantLevels.at(-1);
    const rail = last ? chooseRail(node, last, columns, reserved) : node.y;
    if (last) reserved.push({ y: rail, from: node.level, to: last });
    routes.push({
      node, nearby, rail,
      trunk: addTrack(gapTracks[node.level], [node.y, ...nearby, rail]),
      distant: distantLevels.map((level) => {
        const pins = byLevel.get(level)!;
        return { level, pins, track: addTrack(gapTracks[level - 1], [rail, ...pins]) };
      }),
    });
  }

  const x = [43];
  function right(level: number) {
    return x[level] + (level === 0 ? portRadius : gateWidth);
  }
  gapTracks.forEach((tracks, level) => {
    const trackCount = allocateTracks(tracks);
    x.push(right(level) + Math.max(95, 34 + trackCount * 12));
  });
  if (output.level === 1) x[1] += 50;
  const top = Math.min(...columns.flat().map((node) => node.y - node.height / 2 - 20), ...routes.map(({ rail }) => rail));
  const bottom = Math.max(...columns.flat().map((node) => node.y + node.height / 2 + 27), ...routes.map(({ rail }) => rail));
  const yOffset = 28 - top;
  const width = x[output.level] + portRadius * 2 + 28;

  const wires: Layout["wires"] = [];
  const junctions: Point[] = [];
  function trackX(level: number, track: Track) {
    return right(level) + 20 + track.index * 12;
  }

  for (const { node, trunk, nearby, rail, distant } of routes) {
    const segments: [Point, Point][] = [];
    function add(a: number, ay: number, b: number, by: number) {
      segments.push([[a, ay + yOffset], [b, by + yOffset]]);
    }
    function vertical(at: number, values: number[]) {
      const points = Array.from(new Set(values)).sort((a, b) => a - b);
      for (let i = 1; i < points.length; i++) add(at, points[i - 1], at, points[i]);
    }

    const trunkX = trackX(node.level, trunk);
    add(right(node.level), node.y, trunkX, node.y);
    vertical(trunkX, trunk.values);
    for (const pin of nearby) add(trunkX, pin, x[node.level + 1], pin);

    let railStart = trunkX;
    for (const { level, track, pins } of distant) {
      const branchX = trackX(level - 1, track);
      add(railStart, rail, branchX, rail);
      railStart = branchX;
      vertical(branchX, track.values);
      for (const pin of pins) add(branchX, pin, x[level], pin);
    }

    const network = wirePaths(segments);
    wires.push(...network.paths.map((points) => ({ source: node.ref, points })));
    junctions.push(...network.junctions);
  }

  return {
    width, height: Math.ceil(bottom + yOffset + 28), wires, junctions,
    inputs: columns[0].map((node) => ({ ref: node.ref, x: x[0], y: node.y + yOffset })),
    gates: columns.slice(1, -1).flat().map((node) => ({ gate: node.gate!, x: x[node.level], y: node.y + yOffset, height: node.height })),
    output: { x: x[output.level], y: output.y + yOffset, name: netlist.output.name },
  };
}
