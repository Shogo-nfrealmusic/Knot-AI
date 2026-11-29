"use client";

// /free/87 (the 4-part website setup): a #1–#4 stepper, where picking a step shows that part's tools with each install line
// to copy, and a without / with toggle drawn as two schematic page wireframes that morph into each other.
// Same language as /free/67–86: paper plate on a grid, ink lines, one accent (orange), calm motion. Labels are 12px or more.
// The wireframes are drawn for this page: they are not screenshots of any tool's output.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  FIGMA_TOOLS,
  FIGMA_TOOLS_DOC,
  IMPECCABLE_COMMANDS,
  LIVE_SAFETY,
  MODE_NOTES,
  PARTS,
  PLAYWRIGHT_PROMPT,
  TASTE_WIDTHS,
  VIEW,
  commandLine,
  lerpBoxes,
  partFor,
  toolFor,
  wireframe,
  type Box,
  type CraftKind,
  type Tool,
} from "./data";

export type CraftDemoKind = CraftKind;

export function CraftDemo({ kind }: { kind: CraftDemoKind }) {
  return (
    <div className="cf mt-5 max-w-2xl space-y-3">
      <style>{CF_CSS}</style>
      {kind === "setup" ? <Setup /> : <Compare />}
    </div>
  );
}

/* ───────────── shared parts ───────────── */
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const LABEL = "block font-mono text-[12px] tracking-[0.04em] text-[var(--accent)]";
const LINK = `inline-block rounded-sm font-mono text-[12px] text-[var(--muted)] underline decoration-[var(--rule-strong)] underline-offset-2 hover:text-[var(--ink)] [overflow-wrap:anywhere] ${FOCUS}`;
const RADIO_ON = "border-[var(--ink)] bg-[var(--ink)] text-white";
const RADIO_OFF = "border-[var(--rule)] bg-white text-[var(--soft)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]";

function Plate({ tag, title, sub }: { tag: string; title: string; sub: string }) {
  return (
    <div className="mb-4">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-mono text-[12px] text-[var(--accent)]">{tag}</span>
        <span className="text-[16px] font-semibold text-[var(--ink)]">{title}</span>
      </span>
      <span className="block font-mono text-[12px] text-[var(--muted)]">{sub}</span>
    </div>
  );
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/** The visitor's reduced-motion setting. False on the server and during hydration, so the first client render matches the server's HTML. */
function useReducedMotionSafe() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCE_QUERY);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** A number that glides to `target` over `ms` from wherever it is now; it jumps when the visitor prefers reduced motion. */
function useTween(target: number, ms: number) {
  const reduce = useReducedMotionSafe();
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    let raf = 0;
    const from = current.current;
    const start = performance.now();
    const tick = (now: number) => {
      const k = reduce ? 1 : Math.min(1, (now - start) / ms);
      const v = from + (target - from) * ease(k);
      current.current = v;
      setValue(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return value;
}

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

/** One line to paste. The whole line is the button, so it is easy to tap on a phone. */
function CopyLine({ text }: { text: string }) {
  const { state, copy } = useCopy(text);
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy: ${text}`}
      className={`cf-press flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--rule)] bg-[var(--page)] px-3 py-2 text-left hover:border-[var(--rule-strong)] ${FOCUS}`}
    >
      <span className="min-w-0 font-mono text-[13px] leading-relaxed text-[var(--ink)] [overflow-wrap:anywhere]">{text}</span>
      <span className="shrink-0 font-mono text-[12px]" style={{ color: state === "done" ? "var(--accent)" : "var(--muted)" }} aria-live="polite">
        {state === "done" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </span>
    </button>
  );
}

/* ───────────── figure 1 · the setup, #1 to #4 ───────────── */
const RAIL_X = [36, 116, 196, 276];

/** Four stops on a line; the accent fills up to the picked one, and each stop carries a small glyph of its part. */
function Rail({ at, pick }: { at: number; pick: (n: number) => void }) {
  const fill = RAIL_X[0] + (RAIL_X[3] - RAIL_X[0]) * (at / 3);
  return (
    <svg viewBox="0 0 312 84" className="h-auto w-full" role="img" aria-label="The four parts of the setup, in order">
      <path d={`M${RAIL_X[0]} 30H${RAIL_X[3]}`} stroke="var(--rule-strong)" strokeWidth="1.5" />
      <path d={`M${RAIL_X[0]} 30H${fill}`} stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
      {PARTS.map((p, i) => {
        const on = Math.abs(at - i) < 0.5;
        const passed = at >= i - 0.01;
        const x = RAIL_X[i];
        return (
          <g key={p.n} onClick={() => pick(p.n)} className="cursor-pointer" aria-hidden>
            <circle cx={x} cy="30" r={on ? 17 : 14} fill={on ? "var(--accent)" : "#fff"} stroke={passed ? "var(--accent)" : "var(--ink)"} strokeWidth="1.5" />
            <Glyph n={p.n} x={x} on={on} />
            <text x={x} y="72" textAnchor="middle" className="font-mono" fontSize="12" fill={on ? "var(--ink)" : "var(--muted)"}>
              {`#${p.n} ${p.short}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Taste: a type ramp. Vocabulary: a command caret. Design: a frame. Check: a window with a cursor. */
function Glyph({ n, x, on }: { n: number; x: number; on: boolean }) {
  const c = on ? "#fff" : "var(--ink)";
  if (n === 1)
    return (
      <g fill={c}>
        <rect x={x - 7} y="22" width="14" height="3" rx="1" />
        <rect x={x - 7} y="28" width="10" height="2" rx="1" />
        <rect x={x - 7} y="33" width="7" height="2" rx="1" />
      </g>
    );
  if (n === 2)
    return (
      <g fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${x - 6} 25l4 5-4 5`} />
        <path d={`M${x} 35h6`} />
      </g>
    );
  if (n === 3)
    return (
      <g fill="none" stroke={c} strokeWidth="1.4">
        <rect x={x - 7} y="23" width="14" height="14" rx="1" />
        <path d={`M${x - 7} 28h14M${x - 2} 28v9`} />
      </g>
    );
  return (
    <g fill="none" stroke={c} strokeWidth="1.4" strokeLinejoin="round">
      <rect x={x - 8} y="23" width="16" height="13" rx="2" />
      <path d={`M${x - 8} 27h16`} />
      <path d={`M${x} 29l0 6 1.8-1.6 1.4 2.8 1-.5-1.3-2.7 2.4-.2z`} fill={c} strokeWidth=".5" />
    </g>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  const host = tool.href.replace(/^https:\/\//, "").replace(/\/$/, "");
  return (
    <div className="cf-card">
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-[15px] font-semibold text-[var(--ink)]">{tool.name}</span>
        <span className="font-mono text-[12px] text-[var(--muted)]">{tool.license ?? "Figma"}</span>
      </span>
      {tool.quote ? <p className="mt-2 border-l-2 border-[var(--accent)] pl-3 text-[14px] leading-relaxed text-[var(--ink)]">&ldquo;{tool.quote}&rdquo;</p> : null}
      <p className="mt-2 text-[14px] leading-relaxed text-[var(--soft)]">{tool.what}</p>

      {tool.install.length ? (
        <div className="mt-3">
          <span className={LABEL}>INSTALL</span>
          <div className="mt-2 space-y-1.5">
            {tool.install.map((line) => (
              <CopyLine key={line} text={line} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-3">
          <span className={LABEL}>SET IT UP</span>
          <a href={tool.href} target="_blank" rel="noopener noreferrer" className={`cf-press mt-2 flex min-h-11 items-center justify-between gap-3 rounded-lg border border-[var(--ink)] bg-[var(--ink)] px-3 text-[13px] font-medium text-white ${FOCUS}`}>
            Open Figma&apos;s MCP server docs
            <span aria-hidden>↗</span>
          </a>
        </div>
      )}
      {tool.plugin?.length ? (
        <div className="mt-3">
          <span className={LABEL}>OR AS A CLAUDE CODE PLUGIN</span>
          <div className="mt-2 space-y-1.5">
            {tool.plugin.map((line) => (
              <CopyLine key={line} text={line} />
            ))}
          </div>
        </div>
      ) : null}
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--soft)]">{tool.where}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--soft)]">
        <span className="text-[var(--ink)]">Needs: </span>
        {tool.needs}
      </p>

      {tool.id === "taste" ? (
        <div className="mt-3">
          <span className={LABEL}>ITS CHECKER RENDERS AT</span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {TASTE_WIDTHS.map((w) => (
              <span key={w} className="rounded-md border border-[var(--rule-strong)] px-2 py-0.5 font-mono text-[12px] text-[var(--ink)]">
                {w}px
              </span>
            ))}
          </span>
        </div>
      ) : null}
      {tool.id === "impeccable" ? (
        <div className="mt-3">
          <span className={LABEL}>THE FOUR COMMANDS FROM THE REEL</span>
          <ul className="mt-2 space-y-1.5">
            {IMPECCABLE_COMMANDS.map((c) => (
              <li key={c.name}>
                <CopyLine text={commandLine(c.name)} />
                <span className="mt-0.5 block pl-1 text-[13px] text-[var(--soft)]">{c.does}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-lg border border-dashed border-[var(--accent)] bg-white px-3 py-2 text-[13px] leading-relaxed text-[var(--ink)]">
            Safety tip: live mode can run a CLI agent with approvals off when no chat session is polling. Set{" "}
            <code className="font-mono text-[12px]">{LIVE_SAFETY}</code> to keep it in your chat.
          </p>
        </div>
      ) : null}
      {tool.id === "figma" ? (
        <div className="mt-3">
          <span className={LABEL}>TOOLS CLAUDE GETS</span>
          <ul className="mt-2 space-y-1">
            {FIGMA_TOOLS.map((t) => (
              <li key={t.name} className="text-[13px] leading-relaxed text-[var(--soft)]">
                <code className="font-mono text-[12px] text-[var(--ink)]">{t.name}</code> · {t.does}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {tool.id === "playwright" ? (
        <div className="mt-3">
          <span className={LABEL}>TRY THE README&apos;S PROMPT</span>
          <div className="mt-2">
            <CopyLine text={PLAYWRIGHT_PROMPT} />
          </div>
        </div>
      ) : null}

      <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        <a href={tool.href} target="_blank" rel="noopener noreferrer" className={LINK}>
          Source · {host}
        </a>
        {tool.id === "figma" ? (
          <a href={FIGMA_TOOLS_DOC} target="_blank" rel="noopener noreferrer" className={LINK}>
            Tools · {FIGMA_TOOLS_DOC.replace(/^https:\/\//, "").replace(/\/$/, "")}
          </a>
        ) : null}
      </span>
    </div>
  );
}

function Setup() {
  const [n, setN] = useState(1);
  const part = partFor(n);
  const at = useTween(part.n - 1, 650);
  const shown = ease(1 - Math.min(1, Math.abs(at - (part.n - 1))));
  const pick = (next: number) => setN(partFor(next).n);
  return (
    <figure className="cf-plate p-4 sm:p-6">
      <Plate tag="the setup" title="Four parts, in order" sub="pick a step · copy its install line" />
      <div role="radiogroup" aria-label="Step" className="flex flex-wrap gap-1.5">
        {PARTS.map((p) => (
          <button
            key={p.n}
            type="button"
            role="radio"
            aria-checked={p.n === part.n}
            onClick={() => pick(p.n)}
            className={`cf-press min-h-10 rounded-full border px-3.5 font-mono text-[12px] ${FOCUS} ${p.n === part.n ? RADIO_ON : RADIO_OFF}`}
          >
            #{p.n} {p.short}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-[var(--rule)] bg-white px-2 pt-2">
        <Rail at={at} pick={pick} />
      </div>
      <div key={part.n} className="mt-3 space-y-2" style={{ opacity: 0.35 + 0.65 * shown, transform: `translateY(${(1 - shown) * 6}px)` }} aria-live="polite">
        <p className="text-[16px] font-semibold text-[var(--ink)]">
          <span className="font-mono text-[13px] text-[var(--accent)]">#{part.n} </span>
          {part.title}
        </p>
        <p className="text-[14px] leading-relaxed text-[var(--soft)]">{part.why}</p>
        {part.tools.map((id) => {
          const tool = toolFor(id);
          return tool ? <ToolCard key={id} tool={tool} /> : null;
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" onClick={() => pick(part.n - 1)} disabled={part.n === 1} className={`cf-press min-h-10 rounded-full border border-[var(--rule-strong)] bg-white px-4 font-mono text-[12px] text-[var(--soft)] disabled:opacity-40 ${FOCUS}`}>
          Back
        </button>
        <span className="font-mono text-[12px] text-[var(--muted)]">
          {part.n} of {PARTS.length}
        </span>
        <button type="button" onClick={() => pick(part.n + 1)} disabled={part.n === PARTS.length} className={`cf-press min-h-10 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-4 font-mono text-[12px] text-white disabled:opacity-40 ${FOCUS}`}>
          Next
        </button>
      </div>
    </figure>
  );
}

/* ───────────── figure 2 · without / with ───────────── */
const fillFor = (b: Box, t: number) => {
  switch (b.role) {
    case "nav":
      return "var(--rule)";
    case "title":
      return "var(--ink)";
    case "sub":
    case "band":
      return "var(--rule-strong)";
    case "visual":
      return "var(--page)";
    default:
      return t > 0.5 && b.role === "cta" ? "var(--accent)" : "#fff";
  }
};

function Page({ boxes, t }: { boxes: Box[]; t: number }) {
  const { w, h } = VIEW;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label={t > 0.5 ? "Schematic page drawn with the setup" : "Schematic page drawn without the setup"}>
      <rect x=".5" y=".5" width={w - 1} height={h - 1} rx="8" fill="#fff" stroke="var(--ink)" strokeWidth="1" />
      {/* the 8-point grid shows up as the page settles onto it */}
      <g opacity={0.5 * t} stroke="var(--accent)" strokeWidth=".4">
        {Array.from({ length: Math.floor((w - 32) / 8) + 1 }, (_, i) => (i % 2 === 0 ? <path key={`v${i}`} d={`M${16 + i * 8} 8V${h - 8}`} /> : null))}
      </g>
      {/* the soft blob, which fades as the visual turns into a real frame */}
      {boxes
        .filter((b) => b.role === "visual")
        .map((b) => (
          <ellipse key="blob" cx={b.x + b.w / 2} cy={b.y + b.h / 2} rx={b.w * 0.62} ry={b.h * 0.58} fill="var(--rule)" opacity={0.7 * (1 - t)} />
        ))}
      {boxes.map((b) => {
        const card = b.role.startsWith("card");
        const outline = card || b.role === "visual" || b.role === "cta";
        return (
          <rect
            key={b.role}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx={Math.min(b.r, b.h / 2)}
            fill={fillFor(b, t)}
            fillOpacity={b.role === "visual" ? 0.4 + 0.6 * t : 1}
            stroke={outline ? (b.role === "cta" && t > 0.5 ? "var(--accent)" : "var(--ink)") : "none"}
            strokeWidth="1"
          />
        );
      })}
      {/* inside the cards: two lines each, so they read as content */}
      {boxes
        .filter((b) => b.role.startsWith("card"))
        .map((b) => (
          <g key={`${b.role}-lines`} fill="var(--rule-strong)">
            <rect x={b.x + 8} y={b.y + 8} width={Math.max(8, b.w * 0.5)} height="3" rx="1.5" fill="var(--ink)" />
            {b.h > 28 ? <rect x={b.x + 8} y={b.y + 16} width={Math.max(8, b.w * 0.7)} height="2.5" rx="1.25" /> : null}
          </g>
        ))}
    </svg>
  );
}

function Compare() {
  const [mode, setMode] = useState<"without" | "with">("without");
  const t = useTween(mode === "with" ? 1 : 0, 800);
  const boxes = lerpBoxes(wireframe("without"), wireframe("with"), t);
  const notes = MODE_NOTES[mode];
  return (
    <figure className="cf-plate p-4 sm:p-6">
      <Plate tag="without / with" title="The same page, before and after" sub="flip it · watch the page settle onto a grid" />
      <div role="radiogroup" aria-label="Page" className="flex flex-wrap gap-1.5">
        {(["without", "with"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={m === mode}
            onClick={() => setMode(m)}
            className={`cf-press min-h-10 rounded-full border px-4 text-[13px] font-medium ${FOCUS} ${m === mode ? RADIO_ON : RADIO_OFF}`}
          >
            {m === "without" ? "Without the setup" : "With the setup"}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-[var(--rule)] bg-[var(--page)] p-2 sm:p-3">
        <Page boxes={boxes} t={t} />
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2" aria-live="polite">
        {notes.map((line) => (
          <li key={line} className="cf-card flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink)]">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full" style={{ background: mode === "with" ? "var(--accent)" : "var(--rule-strong)" }} />
            {line}
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        A schematic drawn for this page, not a screenshot of any tool&apos;s output. For a real side by side, Impeccable&apos;s README compares the same model and the same brief with and without it.
      </figcaption>
    </figure>
  );
}

const CF_CSS = `
.cf{--page:#f3f4f1;--ink:#15171a;--soft:#4a4f56;--muted:#6f747b;--rule:#dcded9;--rule-strong:#c4c7c2;--accent:#d77757}
.cf-plate{border-radius:18px;background-color:var(--page);background-image:linear-gradient(to right,rgba(21,23,26,.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(21,23,26,.045) 1px,transparent 1px);background-size:24px 24px;box-shadow:0 0 0 1px var(--rule)}
.cf-card{border-radius:12px;border:1px solid var(--rule);background:#fff;padding:10px 12px}
.cf-press{transition:transform .45s cubic-bezier(.34,1.56,.64,1),border-color .2s,opacity .2s,color .2s,background-color .2s}
.cf-press:active:not(:disabled){transform:scale(.97)}
@media (prefers-reduced-motion:reduce){.cf-press{transition:none}}
`;
