"use client";

import { useState, type RefObject } from "react";
import { useAppearance } from "@/components/ui/appearance";
import { Disclosure } from "@/components/ui/disclosure";
import { Icon } from "@/components/ui/icon";
import { download, makePng, makeSvg, type ImageScale } from "@/lib/export-image";

export type Notify = (message: string, error?: boolean) => void;

interface Props {
  svgRef: RefObject<SVGSVGElement | null>;
  output: string | null;
  enabled: boolean;
  notify: Notify;
}

export function ExportBar({ svgRef, output, enabled, notify }: Props) {
  const { t } = useAppearance();
  const [transparent, setTransparent] = useState(false);
  const [scale, setScale] = useState<ImageScale>(2);
  const [busy, setBusy] = useState(false);

  async function save(format: "svg" | "png" | "clipboard") {
    const svg = svgRef.current;
    if (!svg || !enabled) return;
    setBusy(true);
    try {
      if (format === "clipboard") {
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard unavailable");
        const item = new ClipboardItem({ "image/png": makePng(svg, transparent, scale) });
        await navigator.clipboard.write([item]);
        notify(t.copiedImage);
      } else {
        const blob = format === "svg" ? makeSvg(svg, transparent) : await makePng(svg, transparent, scale);
        download(blob, `logic-gates-${output}.${format}`);
        notify(t.doneDownload);
      }
    } catch {
      notify(format === "clipboard" ? t.clipboardError : t.exportError, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="export-bar" role="group" aria-label={t.export}>
      <span className="export-label">{t.export}</span>
      <div className="export-actions">
        <button type="button" className="button export-button" disabled={!enabled || busy} aria-label={t.downloadSvg} title={t.downloadSvg}
          onClick={() => void save("svg")}><Icon name="download" />SVG</button>
        <button type="button" className="button export-button" disabled={!enabled || busy} aria-label={t.downloadPng} title={t.downloadPng}
          onClick={() => void save("png")}><Icon name="download" />PNG</button>
        <button type="button" className="button export-button copy-image" disabled={!enabled || busy} aria-label={t.copyImage} title={t.copyImage}
          onClick={() => void save("clipboard")}><Icon name="copy" /><span>{t.copyImage}</span></button>
        <Disclosure label={t.exportOptions} buttonClass="button icon-button" panelClass="export-menu" trigger={<Icon name="sliders" />}>
          {() => <>
            <label className="select-option">{t.background}<select value={transparent ? "transparent" : "white"}
              onChange={(event) => setTransparent(event.target.value === "transparent")}>
              <option value="white">{t.white}</option><option value="transparent">{t.transparent}</option>
            </select></label>
            <label className="select-option">{t.scale}<select value={scale} onChange={(event) => setScale(Number(event.target.value) as ImageScale)}>
              <option value="1">1×</option><option value="2">2×</option><option value="3">3×</option>
            </select></label>
          </>}
        </Disclosure>
      </div>
    </div>
  );
}
