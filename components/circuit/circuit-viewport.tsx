"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import type { Circuit } from "@/lib/logic/compile";
import { gateCounts } from "@/lib/logic/types";
import { useAppearance } from "@/components/ui/appearance";
import { Icon } from "@/components/ui/icon";
import { CircuitLabels, drawCircuit } from "./circuit-drawing";

interface Point { x: number; y: number }
interface View extends Point { zoom: number }
const fitted: View = { x: 0, y: 0, zoom: 1 };
const maxZoom = 6;
const minZoom = 0.4;

function rescale(view: View, factor: number, from: Point, to = from): View {
  const zoom = Math.min(maxZoom, Math.max(minZoom, view.zoom * factor));
  const ratio = zoom / view.zoom;
  return { zoom, x: to.x - (from.x - view.x) * ratio, y: to.y - (from.y - view.y) * ratio };
}

function coordinates(svg: SVGSVGElement, x: number, y: number): Point {
  const matrix = svg.getScreenCTM();
  return matrix ? new DOMPoint(x, y).matrixTransform(matrix.inverse()) : { x, y };
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

interface Props {
  circuit: Circuit;
  svgRef: RefObject<SVGSVGElement | null>;
  labels: boolean;
  stale: boolean;
  selected: string | null;
  onGateSelect: (id: string) => void;
}

export function CircuitViewport({ circuit, svgRef, labels, stale, selected, onGateSelect }: Props) {
  const { t } = useAppearance();
  const [view, setView] = useState(fitted);
  const id = useId();
  const pointers = useRef(new Map<number, Point>());
  const dragged = useRef(false);
  const { layout } = circuit;
  const middle = { x: layout.width / 2, y: layout.height / 2 };
  const title = `${t.diagramFor} ${circuit.source}`;
  const summary = gateCounts(circuit.netlist.gates).map(({ type, count }) => `${count} ${type}`).join(", ");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || stale) return;
    function wheel(event: WheelEvent) {
      if (!svg) return;
      event.preventDefault();
      const point = coordinates(svg, event.clientX, event.clientY);
      const rate = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 90 : 1;
      setView((current) => rescale(current, Math.exp(-event.deltaY * rate * 0.0018), point));
    }
    svg.addEventListener("wheel", wheel, { passive: false });
    return () => svg.removeEventListener("wheel", wheel);
  }, [svgRef, stale]);

  function zoom(factor: number) {
    setView((current) => rescale(current, factor, middle));
  }

  function onKeyDown(event: KeyboardEvent) {
    if (stale) return;
    const offsets: Record<string, Point> = { ArrowLeft: { x: -28, y: 0 }, ArrowRight: { x: 28, y: 0 },
      ArrowUp: { x: 0, y: -28 }, ArrowDown: { x: 0, y: 28 } };
    const offset = offsets[event.key];
    if (offset) setView((current) => ({ ...current, x: current.x + offset.x, y: current.y + offset.y }));
    else if (event.key === "+" || event.key === "=") zoom(1.25);
    else if (event.key === "-" || event.key === "−") zoom(0.8);
    else if (event.key === "0") setView(fitted);
    else return;
    event.preventDefault();
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (stale || event.button !== 0) return;
    if (!pointers.current.size) dragged.current = false;
    if (pointers.current.size >= 2) return;
    pointers.current.set(event.pointerId, coordinates(event.currentTarget, event.clientX, event.clientY));
    if (!(event.target as Element).closest("[data-gate]")) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous || stale) return;
    const next = coordinates(event.currentTarget, event.clientX, event.clientY);
    if (!dragged.current && pointers.current.size === 1 && distance(previous, next) < 3) return;
    dragged.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const other = Array.from(pointers.current.entries()).find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, next);
    if (other) {
      const ratio = distance(next, other) / Math.max(0.01, distance(previous, other));
      setView((current) => rescale(current, ratio, midpoint(previous, other), midpoint(next, other)));
    } else {
      setView((current) => ({ ...current, x: current.x + next.x - previous.x, y: current.y + next.y - previous.y }));
    }
  }

  function stop(event: PointerEvent<SVGSVGElement>) {
    pointers.current.delete(event.pointerId);
  }

  return (
    <>
      <div className={`diagram-viewport${stale ? " is-stale" : ""}`} tabIndex={stale ? -1 : 0} onKeyDown={onKeyDown}
        role="group" aria-label={t.diagram} aria-describedby={`${id}-controls`}>
        <span className="sr-only" id={`${id}-controls`}>{t.panKeyboard}</span>
        <svg ref={svgRef} className="diagram-svg" role="img" aria-labelledby={`${id}-title ${id}-desc`}
          viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} height={layout.height}
          onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
          onPointerLeave={(event) => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) stop(event); }}
          onClickCapture={(event) => { if (dragged.current) event.stopPropagation(); }}
          onLostPointerCapture={stop}>
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-desc`}>{`${t.input}: ${circuit.netlist.inputs.join(", ") || "0 / 1"}. ${t.output}: ${circuit.netlist.output.name}. ${summary || t.direct}`}</desc>
          <g data-viewport="" transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
            {drawCircuit({ layout, selected, onGateSelect: stale ? undefined : onGateSelect })}
            <CircuitLabels layout={layout} showGateIds={labels} />
          </g>
        </svg>
      </div>
      {stale ? <span className="stale-label"><Icon name="alert" />{t.stale}</span> : (
        <div className="canvas-controls">
          <span className="pan-hint"><Icon name="move" />{t.pan}</span>
          <div className="zoom-controls" role="group" aria-label="Zoom">
            <button type="button" aria-label={t.zoomOut} title={t.zoomOut} onClick={() => zoom(0.8)} disabled={view.zoom === minZoom}><Icon name="minus" /></button>
            <span>{Math.round(view.zoom * 100)}%</span>
            <button type="button" aria-label={t.zoomIn} title={t.zoomIn} onClick={() => zoom(1.25)} disabled={view.zoom === maxZoom}><Icon name="plus" /></button>
            <button type="button" className="fit-button" aria-label={t.fit} title={t.fit} onClick={() => setView(fitted)}><Icon name="fit" /></button>
          </div>
        </div>
      )}
    </>
  );
}
