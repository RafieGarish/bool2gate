"use client";

import { useRef, type ReactNode } from "react";
import { useAppearance } from "@/components/ui/appearance";
import { Disclosure } from "@/components/ui/disclosure";
import { Icon } from "@/components/ui/icon";
import type { Circuit } from "@/lib/logic/compile";
import type { LogicIssue } from "@/lib/logic/errors";
import { examples } from "@/lib/logic/examples";
import { issueMessage } from "@/lib/i18n";
import { limits, type Notation } from "@/lib/logic/types";

const notations: Notation[] = ["boolean", "logic", "overbar"];
const notationSamples: Record<Notation, string> = { boolean: "A' · B + C", logic: "¬A ∧ B ∨ C", overbar: "A̅ · B + C" };

interface Props {
  source: string;
  notation: Notation;
  pending: boolean;
  issue: LogicIssue | undefined;
  valid: Circuit | null;
  onSource: (source: string) => void;
  onNotation: (notation: Notation) => void;
}

function syntax(source: string, issue?: LogicIssue): ReactNode {
  if (issue) {
    return <>{source.slice(0, issue.start)}<mark>{source.slice(issue.start, issue.end) || " "}</mark>{source.slice(issue.end)}</>;
  }
  return source.split(/([=+.()\[\]{}'*·∧&∨|⊕^⊼⊽⊙!~¬‘’′\u0305\u0304]|\b(?:AND|OR|XOR|NAND|NOR|XNOR)\b)/giu).map((part, index) =>
    index % 2 ? <span key={index}>{part}</span> : part,
  );
}

export function ExpressionEditor({ source, notation, pending, issue, valid, onSource, onNotation }: Props) {
  const { t, language } = useAppearance();
  const field = useRef<HTMLInputElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const symbols = [notation === "overbar" ? "\u0305" : notation === "logic" ? "¬" : "'",
    notation === "logic" ? "∨" : "+", notation === "logic" ? "∧" : "·", "(", ")", "⊕", "0", "1"];

  function select(start: number, end = start) {
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(start, end);
    });
  }

  function insert(symbol: string) {
    const start = field.current?.selectionStart ?? source.length;
    const end = field.current?.selectionEnd ?? start;
    const next = `${source.slice(0, start)}${symbol}${source.slice(end)}`;
    if (next.length > limits.characters) return;
    onSource(next);
    select(start + symbol.length);
  }

  return (
    <section className="card editor-card" aria-labelledby="editor-title">
      <div className="card-heading editor-heading">
        <div className="heading-label"><span className="section-icon"><Icon name="terminal" /></span><h2 id="editor-title"><label htmlFor="expression">{t.editor}</label></h2></div>
        <div className="card-actions editor-actions">
          <Disclosure trigger={<><Icon name="layers" />{t.examples}<Icon name="chevron" className="chevron" /></>} panelClass="examples-menu">
            {(close) => examples.map((example) => (
              <button type="button" key={example.number} className="example-choice" onClick={() => {
                onSource(example.source); close(); select(example.source.length);
              }}><span>{t.example} {example.number}</span><code>{example.source}</code></button>
            ))}
          </Disclosure>
          <Disclosure label={`${t.notation}: ${t[notation]}`} panelClass="notation-menu" buttonClass="button notation-button"
            trigger={<><Icon name="code" /><span>{t[notation]}</span><Icon name="chevron" className="chevron" /></>}>
            {(close) => notations.map((value) => (
              <button type="button" key={value} className="menu-choice" aria-pressed={notation === value}
                onClick={() => { onNotation(value); close(); }}>
                <span>{t[value]}<code>{notationSamples[value]}</code></span>{notation === value && <Icon name="check" />}
              </button>
            ))}
          </Disclosure>
          <button type="button" className="button icon-button clear-button" onClick={() => { onSource(""); select(0); }}
            disabled={!source} title={t.clear} aria-label={t.clear}><Icon name="trash" /></button>
        </div>
      </div>

      <div className={`expression-field${issue ? " has-error" : ""}`}>
        <span className="expression-sign" aria-hidden="true">ƒ</span>
        <div className="expression-line">
          <div className="expression-mirror" ref={mirror} aria-hidden="true">{syntax(source, issue)}</div>
          <input id="expression" aria-label={t.inputLabel} ref={field} type="text" value={source} maxLength={limits.characters}
            placeholder={t.inputPlaceholder} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="done"
            aria-invalid={Boolean(issue)} aria-describedby={issue ? "expression-issue" : "expression-status"}
            onChange={(event) => onSource(event.target.value)}
            onScroll={(event) => { if (mirror.current) mirror.current.scrollLeft = event.currentTarget.scrollLeft; }} />
        </div>
      </div>

      <div className="editor-bottom">
        <div className="symbol-keys" role="group" aria-label={t.symbols}>
          {symbols.map((symbol) => (
            <button type="button" key={symbol} onClick={() => insert(symbol)} onPointerDown={(event) => { if (event.pointerType === "mouse") event.preventDefault(); }}
              aria-label={symbol === "\u0305" ? t.overbar : undefined}>
              {symbol === "\u0305" ? "A̅" : symbol === "'" ? "′" : symbol}
            </button>
          ))}
        </div>
        <div className="editor-meta">
          <div id="expression-status" className={`editor-status${valid && !pending ? " is-valid" : ""}`} aria-live="polite">
            {pending ? t.editing : valid && <><span className="valid-label"><Icon name="checkCircle" />{t.valid}</span>
              <span className="stat-separator" aria-hidden="true" /><span className="valid-stats">{t.variable(valid.netlist.inputs.length)} · {t.gate(valid.netlist.gates.length)}</span></>}
          </div>
          <span className="character-count" title={t.inputLimit}>{source.length}<span> / {limits.characters}</span></span>
        </div>
      </div>
      {issue && <div className="expression-error" id="expression-issue" role="alert" aria-live="polite">
        <Icon name="alert" /><button type="button" title={t.inputPosition} onClick={() => select(issue.start, issue.end)}>
          {issueMessage(issue, language)}
        </button>
      </div>}
    </section>
  );
}
