"use client";

import { useId, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useAppearance } from "@/components/ui/appearance";
import { Disclosure } from "@/components/ui/disclosure";
import { Icon } from "@/components/ui/icon";
import { copyText } from "@/lib/export-image";
import type { Circuit } from "@/lib/logic/compile";
import { formatExpression } from "@/lib/logic/notation";
import { gateCounts, refLabel, type GateType, type Options } from "@/lib/logic/types";
import type { Notify } from "./export-bar";
import { DiagramSettings } from "./options-menu";

const desktopTabs = ["truth", "steps", "parts"] as const;
const mobileTabs = [...desktopTabs, "settings"] as const;
export type AnalysisTab = typeof mobileTabs[number];
const icons = { truth: "table", steps: "steps", parts: "chip", settings: "sliders" } as const;
const mobileQuery = "(max-width: 760px)";
const chips: Record<GateType, string> = { NOT: "7404", AND: "7408", OR: "7432", XOR: "7486", NAND: "7400", NOR: "7402", XNOR: "74266" };

function subscribeMobile(listener: () => void) {
  const media = matchMedia(mobileQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function TruthTable({ circuit, notify }: { circuit: Circuit; notify: Notify }) {
  const { t } = useAppearance();
  const [intermediate, setIntermediate] = useState(false);
  const { netlist, rows } = circuit;
  const gateIds = intermediate ? netlist.gates.map((gate) => gate.id) : [];
  const columns = [...netlist.inputs, ...gateIds];

  async function copyTable(format: "csv" | "plain") {
    const separator = format === "csv" ? "," : "\t";
    const content = [[...columns, netlist.output.name], ...rows.map(({ inputs, gates, output }) => [
      ...inputs, ...(intermediate ? gates : []), output,
    ])].map((row) => row.join(separator)).join(format === "csv" ? "\r\n" : "\n");
    try {
      await copyText(content);
      notify(format === "csv" ? t.copiedCsv : t.copiedText);
    } catch {
      notify(t.clipboardError, true);
    }
  }

  return (
    <>
      <div className="analysis-subheader"><h3>{t.truthTitle}</h3><span>{t.combination(rows.length)}</span></div>
      <div className="truth-scroll" tabIndex={0} role="region" aria-label={t.truthScroll}>
        <table className="truth-table">
          <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}
            <th scope="col" aria-label={`${t.output} ${netlist.output.name}`} className="output-column">{netlist.output.name}<Icon name="arrowRight" /></th></tr></thead>
          <tbody>
            {rows.map(({ inputs, gates, output }, index) => (
              <tr key={index} className={output ? "truthy-row" : undefined}>
                {[...inputs, ...(intermediate ? gates : [])].map((value, column) => <td key={column} data-bit={value}>{value}</td>)}
                <td className="output-column" data-bit={output}><span>{output}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="truth-footer">
        <span className="truth-legend"><i />{t.outputOne}</span>
        <div className="table-actions">
          <button type="button" className="button copy-csv" onClick={() => void copyTable("csv")}><Icon name="copy" />{t.csv}</button>
          <Disclosure label={t.tableOptions} buttonClass="button icon-button" panelClass="table-menu" trigger={<Icon name="chevron" />}>
            {(close) => <>
              <button type="button" className="menu-choice" onClick={() => { void copyTable("plain"); close(); }}>{t.plain}<Icon name="copy" /></button>
              <label className="check-option compact"><span>{t.showIntermediate}</span>
                <input type="checkbox" checked={intermediate} onChange={(event) => setIntermediate(event.target.checked)} /></label>
            </>}
          </Disclosure>
        </div>
      </div>
    </>
  );
}

function Steps({ circuit, notation, selected, onSelect }: {
  circuit: Circuit; notation: Options["notation"]; selected: string | null; onSelect: (id: string) => void;
}) {
  const { t } = useAppearance();
  const { netlist, ast } = circuit;
  const counts = gateCounts(netlist.gates);
  const outputGate = netlist.output.source.kind === "gate" ? netlist.output.source.id : null;

  return (
    <>
      <div className="analysis-subheader"><h3>{t.stepsTitle}</h3></div>
      <ol className="breakdown">
        <li><h4>{t.explicit}</h4><p className="formula">{netlist.output.name} = {formatExpression(ast, notation)}</p></li>
        <li><h4>{t.required}</h4><div className="gate-counts">
          {counts.length ? counts.map(({ type, count }) => <span key={type}>{type} ×{count}</span>) : <span>{t.gate(0)}</span>}
        </div></li>
        <li><h4>{t.assemble}</h4>
          {netlist.gates.length ? <ul className="gate-steps">
            {netlist.gates.map((gate) => (
              <li key={gate.id}>
                <button type="button" aria-pressed={selected === gate.id} onClick={() => onSelect(gate.id)}>
                  <span className="gate-id">{gate.id}</span><code>{gate.type}({gate.inputs.map(refLabel).join(", ")})</code>
                  {outputGate === gate.id && <span className="result-gate"><Icon name="arrowRight" />{netlist.output.name}</span>}
                </button>
              </li>
            ))}
          </ul> : <p className="formula">{refLabel(netlist.output.source)} → {netlist.output.name}<br />{t.direct}</p>}
        </li>
      </ol>
    </>
  );
}

function Parts({ circuit }: { circuit: Circuit }) {
  const { t } = useAppearance();
  const types = gateCounts(circuit.netlist.gates);
  const components = types.flatMap(({ type }) => {
    const fanIns = circuit.netlist.gates.filter((gate) => gate.type === type).map((gate) => gate.inputs.length);
    return Array.from(new Set(fanIns)).sort().map((fanIn) => ({ type, fanIn, count: fanIns.filter((value) => value === fanIn).length }));
  });

  return (
    <>
      <div className="analysis-subheader"><h3>{t.partsTitle}</h3><span>{t.gate(circuit.netlist.gates.length)}</span></div>
      {components.length ? <>
        <div className="parts-scroll">
          <table className="truth-table parts-table">
            <thead><tr>{[t.partsType, t.partsInputs, t.partsCount, t.partsChip].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{components.map(({ type, fanIn, count }) => <tr key={`${type}-${fanIn}`}>
              <th scope="row">{type}</th><td>{fanIn}</td><td>{count}</td><td>{fanIn <= 2 ? chips[type] : "—"}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="parts-note">{t.partsNote}</p>
      </> : <p className="analysis-empty">{t.direct}</p>}
    </>
  );
}

interface AnalysisProps {
  circuit: Circuit | null;
  options: Options;
  onOptions: (values: Partial<Options>) => void;
  selected: string | null;
  onSelect: (id: string) => void;
  tab: AnalysisTab;
  setTab: (tab: AnalysisTab) => void;
  notify: Notify;
}

export function AnalysisPanel({ circuit, options, onOptions, selected, onSelect, tab, setTab, notify }: AnalysisProps) {
  const { t } = useAppearance();
  const id = useId();
  const mobile = useSyncExternalStore(subscribeMobile, () => matchMedia(mobileQuery).matches, () => false);
  const tabs: readonly AnalysisTab[] = mobile ? mobileTabs : desktopTabs;
  const activeTab = !mobile && tab === "settings" ? "truth" : tab;

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.indexOf(activeTab);
    let next: AnalysisTab;
    if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
    else if (event.key === "ArrowLeft") next = tabs[(index + tabs.length - 1) % tabs.length];
    else if (event.key === "Home") next = tabs[0];
    else if (event.key === "End") next = tabs[tabs.length - 1];
    else return;
    event.preventDefault();
    setTab(next);
    document.getElementById(`${id}-${next}`)?.focus();
  }

  return (
    <section className="card analysis-card" aria-labelledby="analysis-title">
      <div className="card-heading analysis-heading">
        <span className="section-icon"><Icon name="table" /></span><h2 id="analysis-title">{t.analysis}</h2>
      </div>
      <div className="analysis-tabs" role="tablist" aria-label={t.analysis} onKeyDown={navigate}>
        {tabs.map((key) => (
          <button type="button" key={key} role="tab" id={`${id}-${key}`} aria-controls={`${id}-panel-${key}`}
            aria-selected={activeTab === key} tabIndex={activeTab === key ? 0 : -1} onClick={() => setTab(key)}>
            <Icon name={icons[key]} />{t[key]}
          </button>
        ))}
      </div>
      {tabs.map((key) => (
        <div key={key} className="analysis-content" id={`${id}-panel-${key}`} role="tabpanel" aria-labelledby={`${id}-${key}`} hidden={activeTab !== key}>
          {key === "settings" ? <DiagramSettings options={options} onChange={onOptions} />
            : !circuit ? <div className="analysis-empty"><Icon name={icons[key]} /><p>{t.tablesHelp}</p></div>
            : key === "truth" ? <TruthTable circuit={circuit} notify={notify} />
              : key === "steps" ? <Steps circuit={circuit} notation={options.notation} selected={selected} onSelect={onSelect} />
                : <Parts circuit={circuit} />}
        </div>
      ))}
    </section>
  );
}
