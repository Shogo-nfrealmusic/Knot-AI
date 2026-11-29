"use client";

// /free/88 (The Instagram agent skill): one small live figure per chapter, drawn for this site rather than cut from the reel.
// Same language as /free/77 (its sibling, the LinkedIn agent skill): paper plate on a grid, ink lines, one accent (orange), calm motion.
// Real: every command, quoted line and rubric item is from github.com/Jakeschincariol/instagram-agent-skill (MIT), see data.ts.
// Nothing here talks to Instagram.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView } from "motion/react";
import {
  EXAMPLES,
  FIGURES,
  FINE_PRINT,
  GATE,
  HOOK_COUNT,
  INSTALL,
  REPO,
  RUBRIC,
  SKILLS,
  TAGLINE,
  VIRAL_RULE,
  VOICE,
  fixFirst,
  multiple,
  profileTotal,
  verdict,
  type InstallRoute,
  type InstagramDemoKind,
} from "./data";

export type { InstagramDemoKind } from "./data";

const ORDER: Record<InstagramDemoKind, number> = { thirteen: 1, install: 2, outlier: 3, profile: 4, fineprint: 5 };

export function InstagramDemo({ kind }: { kind: InstagramDemoKind }) {
  return (
    <figure className="ig mt-5 max-w-2xl rounded-2xl border border-[var(--rule)] bg-[var(--paper,#fbfaf7)] p-4 sm:p-5">
      <style>{IG_CSS}</style>
      <Plate kind={kind} />
      {kind === "thirteen" && <Thirteen />}
      {kind === "install" && <Install />}
      {kind === "outlier" && <Outlier />}
      {kind === "profile" && <Profile />}
      {kind === "fineprint" && <FinePrint />}
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">{FIGURES[kind].caption}</figcaption>
    </figure>
  );
}

/* ───────────── shared parts ───────────── */
function Plate({ kind }: { kind: InstagramDemoKind }) {
  const f = FIGURES[kind];
  return (
    <div className="mb-4">
      <span className="flex items-baseline gap-2">
        <span className="font-mono text-[12px] text-[var(--accent)]">0{ORDER[kind]}/05</span>
        <span className="text-[15px] font-semibold text-[var(--ink)]">{f.title}</span>
      </span>
      <span className="block font-mono text-[11.5px] text-[var(--muted)]">{f.sub}</span>
    </div>
  );
}

const LINK = "underline decoration-[var(--rule-strong)] underline-offset-2 hover:text-[var(--ink)]";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const BTN = `ig-press rounded-full border border-[var(--rule-strong)] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] disabled:opacity-40 ${FOCUS}`;
const PRIMARY = `ig-press inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--ink)] px-4 text-[13.5px] font-medium text-white disabled:opacity-40 ${FOCUS}`;

function Source({ text, path }: { text: string; path?: string }) {
  return (
    <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">
      Source:{" "}
      <a href={path ? `${REPO}/blob/main/${path}` : REPO} target="_blank" rel="noopener noreferrer" className={LINK}>
        {text}
      </a>
    </p>
  );
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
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

/** Counts 0 → total once the figure is on screen. With reduced motion it is `total` from the start. */
function useSteps(total: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.3, once: true });
  const reduce = useReducedMotionSafe();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!visible || reduce) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= total) clearInterval(id);
    }, ms);
    return () => clearInterval(id);
  }, [visible, reduce, total, ms]);
  return { ref, step: reduce ? total : step };
}

function useCopy(text: string) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setState(ok ? "done" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  };
  return { state, copy };
}

function CopyBlock({ text, label }: { text: string; label: string }) {
  const { state, copy } = useCopy(text);
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--rule)] bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--rule)] px-3 py-1.5">
        <span className="font-mono text-[11px] text-[var(--muted)]">{label}</span>
        <button type="button" className={BTN} onClick={copy} aria-label={`Copy: ${label}`}>
          {state === "done" ? "Copied" : state === "failed" ? "Select and copy" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap px-3 py-2.5 font-mono text-[12.5px] leading-relaxed text-[var(--ink)] [overflow-wrap:anywhere]">{text}</pre>
    </div>
  );
}

/* ───────────── 01 thirteen ───────────── */
function Thirteen() {
  const { ref, step } = useSteps(SKILLS.length, 90);
  const [open, setOpen] = useState(0);
  return (
    <div ref={ref}>
      <p className="mb-3 text-[13px] text-[var(--soft)]">{TAGLINE}</p>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {SKILLS.map((s, i) => (
          <button
            key={s.command}
            type="button"
            aria-pressed={open === i}
            onClick={() => setOpen(i)}
            className={`ig-press ig-in rounded-lg px-2.5 py-2 text-left font-mono text-[12.5px] ${FOCUS} ${open === i ? "bg-[var(--ink)] text-white" : "bg-white text-[var(--ink)] shadow-[0_0_0_1px_var(--rule)]"}`}
            style={{ opacity: i < step ? 1 : 0.15 }}
          >
            {s.command}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-[var(--rule)] bg-white px-3 py-2.5" aria-live="polite">
        <span className="font-mono text-[12px] text-[var(--accent)]">{SKILLS[open].command}</span>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--ink)]">{SKILLS[open].does}</p>
        {open === 0 && <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">skills/ig-reel/hooks.json · {HOOK_COUNT} formulas</p>}
      </div>
      <p className="mt-2 font-mono text-[11.5px] text-[var(--muted)]">{Math.min(step, SKILLS.length)} / {SKILLS.length} skills</p>
      <Source text="README.md · The thirteen" path="README.md" />
    </div>
  );
}

/* ───────────── 02 install ───────────── */
function Install() {
  const [route, setRoute] = useState<InstallRoute>("paste");
  const r = INSTALL[route];
  return (
    <div>
      <div role="radiogroup" aria-label="Install route" className="mb-3 inline-flex max-w-full flex-wrap gap-1 rounded-[18px] bg-white p-1 shadow-[0_0_0_1px_var(--rule)]">
        {(Object.keys(INSTALL) as InstallRoute[]).map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={route === id}
            onClick={() => setRoute(id)}
            className={`ig-press rounded-full px-3 py-1.5 text-[12.5px] font-medium ${FOCUS} ${route === id ? "bg-[var(--ink)] text-white" : "text-[var(--soft)] hover:text-[var(--ink)]"}`}
          >
            {INSTALL[id].label}
          </button>
        ))}
      </div>
      <CopyBlock text={r.text} label={r.where} />
      <div className="mt-3 rounded-lg border border-dashed border-[var(--rule-strong)] px-3 py-2.5">
        <span className="font-mono text-[11px] text-[var(--accent)]">next · voice.md</span>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">{VOICE}</p>
      </div>
      <Source text="README.md · Install" path="README.md" />
    </div>
  );
}

/* ───────────── 03 outlier ───────────── */
function Outlier() {
  const [views, setViews] = useState(400000);
  const [median, setMedian] = useState(3500);
  const m = multiple(views, median);
  const v = verdict(m);
  const max = 120;
  const w = Math.min(1, m / max);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {EXAMPLES.map((e) => (
          <button key={e.account} type="button" className={BTN} onClick={() => (setViews(e.views), setMedian(e.median))}>
            {e.account} · {e.views.toLocaleString("en-US")} views
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[12.5px] text-[var(--soft)]">
          This reel&apos;s views
          <input type="number" min={0} value={views} onChange={(e) => setViews(Math.max(0, Number(e.target.value) || 0))} className={`mt-1 block w-full rounded-lg border border-[var(--rule)] bg-white px-3 py-2 font-mono text-[14px] text-[var(--ink)] ${FOCUS}`} />
        </label>
        <label className="text-[12.5px] text-[var(--soft)]">
          That account&apos;s usual views (median)
          <input type="number" min={1} value={median} onChange={(e) => setMedian(Math.max(0, Number(e.target.value) || 0))} className={`mt-1 block w-full rounded-lg border border-[var(--rule)] bg-white px-3 py-2 font-mono text-[14px] text-[var(--ink)] ${FOCUS}`} />
        </label>
      </div>
      <div className="mt-4 rounded-lg bg-[var(--ink)] px-4 py-3 text-white" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-mono text-[28px] font-semibold">{m.toFixed(1)}x</span>
          <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11.5px] ${v === "signal" ? "bg-[var(--accent)] text-white" : "bg-white/15 text-white/80"}`}>
            {v === "signal" ? "signal" : v === "normal" ? "a normal day" : "in between"}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
          <div className="ig-bar h-full rounded-full bg-[var(--accent)]" style={{ width: `${w * 100}%` }} />
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink)]">&ldquo;{VIRAL_RULE}&rdquo;</p>
      <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">The two buttons use the README&apos;s 400,000-view example; the medians are made up for the figure.</p>
      <Source text="skills/ig-viral/SKILL.md" path="skills/ig-viral/SKILL.md" />
    </div>
  );
}

/* ───────────── 04 profile ───────────── */
function Profile() {
  const [ticked, setTicked] = useState<string[]>([]);
  const total = profileTotal(ticked);
  const next = fixFirst(ticked)[0];
  const toggle = (id: string) => setTicked((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  return (
    <div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {RUBRIC.map((r) => (
          <li key={r.id}>
            <label className={`ig-press flex cursor-pointer items-center gap-2.5 rounded-lg bg-white px-3 py-2 shadow-[0_0_0_1px_var(--rule)] ${ticked.includes(r.id) ? "ring-1 ring-[var(--accent)]" : ""}`}>
              <input type="checkbox" checked={ticked.includes(r.id)} onChange={() => toggle(r.id)} className="accent-[var(--accent)]" />
              <span className="flex-1 text-[12.5px] text-[var(--ink)]">{r.label}</span>
              <span className="font-mono text-[12px] text-[var(--accent)]">{r.points}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-[var(--ink)] px-4 py-3 text-white" aria-live="polite">
        <span className="font-mono text-[24px] font-semibold">{total} / 100</span>
        <span className="text-[12.5px] text-white/80">{next ? `Fix first: ${next.label} (${next.points})` : "Full marks on every item."}</span>
      </div>
      <Source text="skills/ig-profile/rubric.json" path="skills/ig-profile/rubric.json" />
    </div>
  );
}

/* ───────────── 05 fine print ───────────── */
function FinePrint() {
  const [yes, setYes] = useState(false);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center text-[12.5px]">
        <div className="rounded-lg bg-white px-2 py-3 shadow-[0_0_0_1px_var(--rule)]">Claude writes<br /><span className="font-mono text-[11px] text-[var(--muted)]">a draft</span></div>
        <div className={`rounded-lg px-2 py-3 ${yes ? "bg-[var(--accent)] text-white" : "bg-white shadow-[0_0_0_1px_var(--rule)]"}`}>You say yes<br /><span className="font-mono text-[11px] opacity-80">copy-ready block</span></div>
        <div className={`rounded-lg px-2 py-3 ${yes ? "bg-[var(--ink)] text-white" : "bg-white text-[var(--muted)] shadow-[0_0_0_1px_var(--rule)]"}`}>You post<br /><span className="font-mono text-[11px] opacity-80">in Instagram</span></div>
      </div>
      <button type="button" className={`${PRIMARY} mt-3`} onClick={() => setYes((v) => !v)} aria-pressed={yes}>
        {yes ? "Undo" : "Say yes"}
      </button>
      <p className="mt-3 text-[13.5px] font-medium text-[var(--ink)]">{GATE}</p>
      <ul className="mt-2 list-disc pl-5 text-[13px] leading-relaxed text-[var(--soft)]">
        {FINE_PRINT.map((x) => <li key={x}>{x}</li>)}
      </ul>
      <Source text="README.md · The fine print" path="README.md" />
    </div>
  );
}

const IG_CSS = `
.ig .ig-press{transition:transform .12s ease,background-color .2s ease,color .2s ease,opacity .3s ease}
.ig .ig-press:active{transform:scale(.97)}
.ig .ig-bar{transition:width .45s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion: reduce){.ig .ig-press,.ig .ig-bar{transition:none}}
`;
