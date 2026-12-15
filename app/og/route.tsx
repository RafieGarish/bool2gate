import { ImageResponse } from "next/og";
import { circuitLabels, drawCircuit, exportInk } from "@/components/circuit/circuit-drawing";
import { compile } from "@/lib/logic/compile";
import { defaultSource } from "@/lib/logic/examples";
import { defaultOptions } from "@/lib/logic/types";
import { readState } from "@/lib/url-state";

export async function GET(request: Request) {
  const { source, options } = readState(new URL(request.url).searchParams);
  const compiled = compile(source, options);
  const result = compiled.kind === "valid" ? compiled : compile(defaultSource, defaultOptions);
  if (result.kind !== "valid") return new Response(null, { status: 500 });

  const { layout, netlist } = result.circuit;
  const expression = result.circuit.source.trim();
  const message = expression.length > 64 ? `${expression.slice(0, 63)}…` : expression;
  const scale = Math.min(1050 / layout.width, 359 / layout.height);
  const width = Math.round(layout.width * scale);
  const height = Math.round(layout.height * scale);

  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", width: 1200, height: 630, background: "#f1f5ff", color: "#152746", padding: 43 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 700 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 45, height: 45, background: "#2754c5", borderRadius: 11 }}>
          <svg width={27} height={27} viewBox="0 0 24 24"><path d="M3 7h5m-5 10h5m0-13h4a8 8 0 0 1 0 16H8zM20 12h2M3 12h5" stroke="white" strokeWidth="1.8" fill="none" /></svg>
        </div>
        Logic Gates Maker
      </div>
      <div style={{ display: "flex", fontSize: 34, fontWeight: 700, margin: "15px 0 22px", color: "#244780" }}>{message}</div>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", background: "#fff", border: "2px solid #dce6fa", borderRadius: 20 }}>
        <div style={{ display: "flex", position: "relative", width, height }}>
          <svg width={width} height={height} viewBox={`0 0 ${layout.width} ${layout.height}`}>
            {drawCircuit({ layout, ink: exportInk })}
          </svg>
          {circuitLabels(layout, options.showGateLabels).map(({ id, text, x, y, size, color }) => {
            const fontSize = size * scale;
            return <div key={id} style={{
              display: "flex", justifyContent: "center", alignItems: "center", position: "absolute",
              left: x * scale - fontSize * 2, top: y * scale - fontSize, width: fontSize * 4, height: fontSize * 2,
              color: exportInk[color], fontSize, fontWeight: 700,
            }}>{text}</div>;
          })}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 19, color: "#485d7f", marginTop: 14 }}>{`${netlist.inputs.length} variabel · ${netlist.gates.length} gerbang`}</div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
