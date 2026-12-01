"use client";

// /free/91 (Claude Code mods): one figure, "where a mod can reach". A schematic Claude Code window (transcript, a pane beside it,
// a band above the prompt, the prompt, the status line) with two things outside it (another session, the request to a model).
// Pick one of the three uses: the part it touches lights up, and the docs' line and a starting prompt show under it.
// Same language as /free/67–90: paper plate on a grid, ink lines, one accent (orange), calm motion.
// It is a drawing, not a screenshot and not a running mod. Every label is HTML at 12px or more, so it stays readable on a phone.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MOD_USES, PROMPT_LABEL, modUseFor, quoteParts, regionLabel, type ModRegion, type ModUse, type ModUseId } from "./data";

export type ModsDemoKind = "map";

export function ModsDemo({ kind }: { kind: ModsDemoKind }) {
  return (
    <div className="md mt-5 max-w-2xl space-y-3">
      <style>{MD_CSS}</style>
      {kind === "map" ? <Picker /> : null}
    </div>
  );
}

/* ───────────── shared parts ───────────── */
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const LABEL = "block font-mono text-[12px] tracking-[0.04em] text-[var(--accent)]";
const RADIO_ON = "border-[var(--ink)] bg-[var(--ink)] text-white";
const RADIO_OFF = "border-[var(--rule)] bg-white text-[var(--soft)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]";

/** Copies `text`; the label turns to "Copied" for a moment, or to "Select it" if the browser refuses. */
function useCopy(text: string) {
  const [last, setLast] = useState<{ text: string; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setLast({ text, ok });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLast(null), 1800);
  };
  const state: "idle" | "done" | "failed" = last && last.text === text ? (last.ok ? "done" : "failed") : "idle";
  return { state, copy };
}

/** The starting prompt. The whole line is the button, so it is easy to tap. */
function CopyPrompt({ prompt }: { prompt: string }) {
  const { state, copy } = useCopy(prompt);
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy prompt: ${prompt}`}
      className={`md-press flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--rule)] bg-[var(--page)] px-3 py-2 text-left hover:border-[var(--rule-strong)] ${FOCUS}`}
    >
      <span className="min-w-0 font-mono text-[13px] leading-relaxed text-[var(--ink)] [overflow-wrap:anywhere]">{prompt}</span>
      <span className="shrink-0 font-mono text-[12px]" style={{ color: state === "done" ? "var(--accent)" : "var(--muted)" }} aria-live="polite">
        {state === "done" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </span>
    </button>
  );
}

/** One part of the drawing. It lights up when the picked use touches it. */
function Region({ id, on, className = "", children }: { id: ModRegion; on: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={`md-region ${className}`} data-on={on}>
      <span className="md-tag font-mono">{regionLabel(id)}</span>
      {children}
    </div>
  );
}

/** Grey bars standing in for text. */
function Bars({ widths }: { widths: string[] }) {
  return (
    <span className="mt-2 block space-y-1.5">
      {widths.map((w, i) => (
        <span key={i} className="md-bar-line block" style={{ width: w }} />
      ))}
    </span>
  );
}

/** Something leaves `from` and arrives at `to`; the dot runs while the part is lit. */
function Track({ from, to, on }: { from: string; to: string; on: boolean }) {
  return (
    <span className="mt-2 flex items-center gap-2">
      <span className="md-chip">{from}</span>
      <span className="md-line" data-on={on}>
        <span className="md-rail">
          <i />
        </span>
      </span>
      <span className="md-chip md-chip-to" data-on={on}>
        {to}
      </span>
    </span>
  );
}

/* ───────────── the drawing: a Claude Code window, and the two things a mod reaches outside it ───────────── */
function Schematic({ use }: { use: ModUse }) {
  const on = (region: ModRegion) => use.touches.includes(region);
  return (
    <div aria-hidden>
      <div className="md-window">
        <div className="flex items-center gap-1.5 border-b border-[var(--rule)] px-3 py-2">
          <i className="md-light" />
          <i className="md-light" />
          <i className="md-light" />
          <span className="ml-1.5 font-mono text-[12px] text-[var(--muted)]">Claude Code · this session</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_40%] gap-2 p-2">
          <Region id="transcript" on={on("transcript")} className="min-h-[8.5rem]">
            <Bars widths={["82%", "64%", "74%"]} />
            <span className="md-msg mt-2.5" data-on={on("transcript")}>
              message from another session · plain text
            </span>
          </Region>
          <Region id="pane" on={on("pane")} className="min-h-[8.5rem]">
            <span className="mt-2 flex flex-wrap gap-1.5">
              <span className="md-tab md-tab-a">tab</span>
              <span className="md-tab md-tab-b">tab</span>
            </span>
            <Bars widths={["90%", "62%"]} />
            <span className="md-btn mt-2">button</span>
          </Region>
        </div>
        <div className="px-2">
          <Region id="band" on={on("band")}>
            <span className="md-meter mt-2 block">
              <i />
            </span>
          </Region>
        </div>
        <div className="px-2 pt-2">
          <Region id="prompt" on={false}>
            <span className="mt-1.5 flex items-center gap-1.5 font-mono text-[13px] text-[var(--ink)]">
              &gt;
              <span className="md-caret inline-block h-[1em] w-[2px] bg-[var(--ink)]" />
            </span>
          </Region>
        </div>
        <div className="mt-2 border-t border-[var(--rule)] px-3 py-1.5 font-mono text-[12px] text-[var(--muted)]">{regionLabel("status")}</div>
      </div>

      <span className="mt-3 block font-mono text-[12px] text-[var(--muted)]">Outside the window</span>
      <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Region id="peer" on={on("peer")}>
          <Track from="this session" to="session B" on={on("peer")} />
        </Region>
        <Region id="route" on={on("route")}>
          <Track from="request" to="haiku" on={on("route")} />
        </Region>
      </div>
    </div>
  );
}

/** The docs' line with its code picked out. */
function Quote({ text }: { text: string }) {
  return (
    <>
      &ldquo;
      {quoteParts(text).map((part, i) =>
        part.code ? (
          <code key={i} className="rounded bg-[var(--page)] px-1 font-mono text-[13px] [overflow-wrap:anywhere]">
            {part.text}
          </code>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
      &rdquo;
    </>
  );
}

/* ───────────── figure · pick a use, see the part it touches ───────────── */
function Picker() {
  const [id, setId] = useState<ModUseId>(MOD_USES[0].id);
  const use = modUseFor(id) ?? MOD_USES[0];
  const lit = use.touches.map(regionLabel).join(" and ");
  return (
    <figure className="md-plate p-4 sm:p-6">
      <div className="mb-4">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-[12px] text-[var(--accent)]">start here</span>
          <span className="text-[16px] font-semibold text-[var(--ink)]">Where a mod can reach</span>
        </span>
        <span className="block font-mono text-[12px] text-[var(--muted)]">pick a use · see the part it touches</span>
      </div>

      <div role="radiogroup" aria-label="What the mod does" className="flex flex-wrap gap-1.5">
        {MOD_USES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === id}
            onClick={() => setId(item.id)}
            className={`md-press min-h-10 rounded-full border px-3.5 font-mono text-[13px] font-medium ${FOCUS} ${item.id === id ? RADIO_ON : RADIO_OFF}`}
          >
            {index + 1}. {item.tab}
          </button>
        ))}
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]" aria-live="polite">
        <span className="font-medium text-[var(--ink)]">{use.title}. </span>
        It touches: {lit}.
      </p>

      <div className="mt-3">
        <Schematic use={use} />
      </div>

      <div className="md-card mt-3">
        <span className={LABEL}>WHAT THE DOCS SAY</span>
        <p className="mt-2 border-l-2 border-[var(--accent)] pl-3 text-[14px] leading-relaxed text-[var(--ink)]">
          <Quote text={use.quote} />
        </p>
        <a
          href={use.source.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-1.5 inline-block rounded-sm font-mono text-[12px] text-[var(--muted)] underline decoration-[var(--rule-strong)] underline-offset-2 hover:text-[var(--ink)] [overflow-wrap:anywhere] ${FOCUS}`}
        >
          {use.source.label} · {use.source.href.replace("https://", "")}
        </a>
        <span className={`${LABEL} mt-3 border-t border-[var(--rule)] pt-3`}>WHAT IT DOES NOT SAY</span>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--soft)]">{use.note}</p>
      </div>

      <div className="md-card mt-2">
        <span className={LABEL}>{PROMPT_LABEL.toUpperCase()}</span>
        <div className="mt-2">
          <CopyPrompt prompt={use.prompt} />
        </div>
        <span className="mt-1.5 block text-[13px] leading-relaxed text-[var(--soft)]">Paste it into a Claude Code session and change the details to yours.</span>
      </div>

      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        A drawing of the layout the docs describe, not a screenshot and not a running mod.
      </figcaption>
    </figure>
  );
}

const MD_CSS = `
.md{--page:#f3f4f1;--ink:#15171a;--soft:#4a4f56;--muted:#6f747b;--rule:#dcded9;--rule-strong:#c4c7c2;--accent:#d77757;--tint:rgba(215,119,87,.10)}
.md-plate{border-radius:18px;background-color:var(--page);background-image:linear-gradient(to right,rgba(21,23,26,.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(21,23,26,.045) 1px,transparent 1px);background-size:24px 24px;box-shadow:0 0 0 1px var(--rule)}
.md-card{border-radius:12px;border:1px solid var(--rule);background:#fff;padding:10px 12px}
.md-press{transition:transform .45s cubic-bezier(.34,1.56,.64,1),border-color .2s,opacity .2s,color .2s,background-color .2s}
.md-press:active:not(:disabled){transform:scale(.97)}
.md-window{border-radius:14px;border:1px solid var(--rule-strong);background:#fff;overflow:hidden}
.md-light{display:block;width:8px;height:8px;border-radius:50%;border:1px solid var(--rule-strong)}
.md-region{border-radius:10px;border:1px solid var(--rule);background:#fff;padding:8px 10px;transition:border-color .3s,background-color .3s,box-shadow .3s}
.md-region[data-on="true"]{border-color:var(--accent);background:var(--tint);box-shadow:0 0 0 3px rgba(215,119,87,.14)}
.md-tag{display:block;font-size:12px;line-height:1.3;color:var(--muted);transition:color .3s}
.md-region[data-on="true"]>.md-tag{color:var(--ink);font-weight:600}
.md-bar-line{height:6px;border-radius:3px;background:var(--rule)}
.md-msg{display:block;border-radius:8px;border:1px dashed var(--rule-strong);padding:5px 8px;font-size:12px;line-height:1.35;color:var(--muted);opacity:0;transform:translateY(4px);transition:opacity .35s,transform .45s cubic-bezier(.22,1,.36,1),border-color .3s,color .3s}
.md-msg[data-on="true"]{opacity:1;transform:none;border-color:var(--accent);border-style:solid;background:#fff;color:var(--ink)}
.md-tab{position:relative;border-radius:6px;border:1px solid var(--rule);padding:1px 8px;font-size:12px;color:var(--muted);background:#fff}
.md-region[data-on="true"] .md-tab{border-color:var(--rule-strong);color:var(--ink)}
.md-region[data-on="true"] .md-tab-a{animation:md-tab 3.2s steps(1) infinite}
.md-region[data-on="true"] .md-tab-b{animation:md-tab 3.2s steps(1) -1.6s infinite}
@keyframes md-tab{0%,49%{border-color:var(--accent);color:var(--accent)}50%,100%{border-color:var(--rule-strong);color:var(--ink)}}
.md-btn{display:inline-block;border-radius:999px;border:1px solid var(--rule-strong);padding:1px 10px;font-size:12px;color:var(--muted);background:#fff}
.md-region[data-on="true"] .md-btn{border-color:var(--ink);color:var(--ink)}
.md-meter{height:6px;border-radius:3px;background:var(--rule);overflow:hidden}
.md-meter i{display:block;height:100%;width:100%;border-radius:3px;background:var(--rule-strong);transform:scaleX(.35);transform-origin:left;transition:background-color .3s}
.md-region[data-on="true"] .md-meter i{background:var(--accent);animation:md-meter 3.6s cubic-bezier(.45,0,.2,1) infinite alternate}
@keyframes md-meter{from{transform:scaleX(.2)}to{transform:scaleX(.85)}}
.md-caret{animation:md-caret 1s steps(1) infinite}
@keyframes md-caret{50%{opacity:0}}
.md-chip{flex:none;border-radius:999px;border:1px solid var(--rule-strong);background:#fff;padding:2px 9px;font-size:12px;line-height:1.5;color:var(--soft);transition:border-color .3s,color .3s,background-color .3s}
.md-chip-to[data-on="true"]{border-color:var(--accent);background:var(--accent);color:#fff}
.md-line{position:relative;flex:1;min-width:24px;height:12px;overflow:hidden}
.md-line::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px dashed var(--rule-strong)}
.md-line[data-on="true"]::before{border-top-color:var(--accent)}
.md-rail{position:absolute;inset:0;transform:translateX(-8px)}
.md-rail i{position:absolute;left:0;top:2.5px;width:7px;height:7px;border-radius:50%;background:var(--accent);opacity:0}
.md-line[data-on="true"] .md-rail{animation:md-run 1.8s cubic-bezier(.45,0,.2,1) infinite}
.md-line[data-on="true"] .md-rail i{opacity:1}
@keyframes md-run{from{transform:translateX(-8px)}to{transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){
.md-caret,.md-region[data-on="true"] .md-tab-a,.md-region[data-on="true"] .md-tab-b,.md-region[data-on="true"] .md-meter i,.md-line[data-on="true"] .md-rail{animation:none}
.md-line[data-on="true"] .md-rail{transform:translateX(45%)}
.md-region[data-on="true"] .md-tab-a{border-color:var(--accent);color:var(--accent)}
.md-region[data-on="true"] .md-meter i{transform:scaleX(.6)}
.md-press,.md-msg,.md-region{transition:none}
}
`;
