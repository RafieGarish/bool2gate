"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { CircuitViewport } from "@/components/circuit/circuit-viewport";
import { AppHeader } from "@/components/ui/app-header";
import { useAppearance } from "@/components/ui/appearance";
import { Disclosure } from "@/components/ui/disclosure";
import { Icon } from "@/components/ui/icon";
import { copyText } from "@/lib/export-image";
import { compile, type Circuit, type Compilation } from "@/lib/logic/compile";
import { examples } from "@/lib/logic/examples";
import type { Options } from "@/lib/logic/types";
import { readState, writeState, type WorkbenchState } from "@/lib/url-state";
import { AnalysisPanel, type AnalysisTab } from "./analysis-panel";
import { ExportBar } from "./export-bar";
import { ExpressionEditor } from "./expression-editor";
import { OptionsMenu } from "./options-menu";

function stateReducer(state: WorkbenchState, action: { source: string } | { options: Partial<Options> }): WorkbenchState {
  return "source" in action ? { ...state, source: action.source } : { ...state, options: { ...state.options, ...action.options } };
}

interface Preview {
  source: string;
  options: Pick<Options, "shareNot" | "maxFanIn" | "mergeInverted">;
  result: Compilation;
  last: Circuit | null;
}

function updatePreview(source: string, options: Preview["options"], last: Circuit | null): Preview {
  const result = compile(source, options);
  return { source, options, result, last: result.kind === "valid" ? result.circuit : last };
}

export function Workbench() {
  const [search, setSearch] = useState("");
  useEffect(() => {
    const read = () => { if (location.pathname === "/") setSearch(location.search); };
    const initial = setTimeout(read, 0);
    window.addEventListener("popstate", read);
    return () => { clearTimeout(initial); window.removeEventListener("popstate", read); };
  }, []);
  return <WorkbenchSession key={search} initial={readState(new URLSearchParams(search))} />;
}

function WorkbenchSession({ initial }: { initial: WorkbenchState }) {
  const { t } = useAppearance();
  const [state, dispatch] = useReducer(stateReducer, initial);
  const { source, options } = state;
  const { shareNot, maxFanIn, mergeInverted } = options;
  const [preview, setPreview] = useState(() => updatePreview(initial.source, initial.options, null));
  const [tab, setTab] = useState<AnalysisTab>("truth");
  const [highlight, setHighlight] = useState<{ circuit: Circuit; id: string } | null>(null);
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = source !== preview.source || shareNot !== preview.options.shareNot || maxFanIn !== preview.options.maxFanIn
    || mergeInverted !== preview.options.mergeInverted;
  const valid = preview.result.kind === "valid" ? preview.result.circuit : null;
  const issue = !pending && preview.result.kind === "invalid" ? preview.result.issue : undefined;
  const currentDiagram = source.trim() ? preview.last : null;
  const selected = highlight && highlight.circuit === currentDiagram ? highlight.id : null;
  const ready = Boolean(valid && !pending && currentDiagram);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPreview((previous) => updatePreview(source, { shareNot, maxFanIn, mergeInverted }, previous.last)), 150);
    return () => clearTimeout(timer);
  }, [source, shareNot, maxFanIn, mergeInverted, pending]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.pathname !== "/") return;
      writeState(url.searchParams, state);
      if (url.search !== window.location.search) history.replaceState(null, "", url);
    }, 500);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function notify(message: string, error = false) {
    clearTimeout(toastTimer.current);
    setNotice({ message, error });
    toastTimer.current = setTimeout(() => setNotice(null), 3300);
  }

  function onSelect(id: string) {
    if (!currentDiagram) return;
    setHighlight(selected === id ? null : { id, circuit: currentDiagram });
  }

  function getShareUrl() {
    const url = new URL("/", window.location.href);
    writeState(url.searchParams, state, true);
    return url.toString();
  }

  async function share() {
    const url = getShareUrl();
    try { await copyText(url); notify(t.copiedLink); }
    catch { notify(t.clipboardError, true); }
  }

  function setSource(value: string) { dispatch({ source: value }); }
  function setOptions(values: Partial<Options>) { dispatch({ options: values }); }

  return (
    <>
      <AppHeader current="workspace" action={
        <Disclosure label={t.share} disabled={!ready} buttonClass="button primary-button share-button" panelClass="share-menu"
          trigger={<><Icon name="share" /><span>{t.share}</span></>}>
          {() => <div className="share-content">
            <h2>{t.shareTitle}</h2><p>{t.shareHint}</p>
            <input type="text" aria-label={t.shareTitle} value={getShareUrl()} readOnly onFocus={(event) => event.currentTarget.select()} />
            <button type="button" className="button primary-button" onClick={() => void share()}><Icon name="link" />{t.copyLink}</button>
          </div>}
        </Disclosure>
      } />
      <main className="page-width workspace" id="main-content">
        <div className="page-intro">
          <h1>{t.workspace}</h1>
          <p>{t.intro}</p>
        </div>
        <ExpressionEditor source={source} notation={options.notation} pending={pending} issue={issue} valid={valid}
          onSource={setSource} onNotation={(notation) => setOptions({ notation })} />

        <div className="workbench-grid">
          <section className="card diagram-card" aria-labelledby="diagram-title">
            <div className="card-heading diagram-heading">
              <span className="section-icon"><Icon name="nodes" /></span><h2 id="diagram-title">{t.diagram}</h2>
              <div className="card-actions desktop-options"><OptionsMenu options={options} onChange={setOptions} /></div>
            </div>
            <div className="canvas-frame">
              {currentDiagram ? (
                <CircuitViewport key={`${currentDiagram.source}|${maxFanIn}|${shareNot}|${mergeInverted}`} circuit={currentDiagram}
                  labels={options.showGateLabels} svgRef={svg} stale={Boolean(issue)} selected={selected}
                  onGateSelect={(id) => { onSelect(id); setTab("steps"); }} />
              ) : (
                <div className="canvas-empty">
                  <span className="empty-icon"><Icon name="brand" /></span><h3>{t.emptyTitle}</h3><p>{t.emptyText}</p>
                  <div className="empty-examples">
                    {examples.map((example) => <button type="button" key={example.number} className="button" onClick={() => setSource(example.source)}
                      title={example.source}>{t.example} {example.number}</button>)}
                  </div>
                </div>
              )}
            </div>
            <div className="diagram-legend">
              <span><i className="input-marker" />{t.input}</span><span><i className="output-marker" />{t.output}</span>
              <span><i className="junction-marker" />{t.junction}</span>
            </div>
            <ExportBar svgRef={svg} output={valid?.netlist.output.name ?? null} enabled={ready} notify={notify} />
          </section>
          <AnalysisPanel circuit={source.trim() && !issue ? valid : null} options={options} onOptions={setOptions} selected={selected}
            onSelect={onSelect} tab={tab} setTab={setTab} notify={notify} />
        </div>
      </main>
      <div className="toast-region" role="status" aria-live="polite">
        {notice && <div className={`toast${notice.error ? " toast-error" : ""}`}><Icon name={notice.error ? "alert" : "checkCircle"} />{notice.message}</div>}
      </div>
    </>
  );
}
