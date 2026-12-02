"use client";

// /free/93 (five plugins for vibe coding with Claude Code or Codex): a picker and five small live figures, drawn for this site rather than cut from the reel.
// Same language as /free/67–91: paper plate on a grid, ink lines, one accent (orange), calm motion.
// Real: every install line, command, file name and quoted sentence is from the READMEs (see data.ts).
// Illustrations: the browser page, the call to the database, the scan, the page being read and the two documents. Nothing here runs the tools.
// Every label is HTML at 12px or more, never text inside a scaled SVG, so it stays readable on a phone.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView } from "motion/react";
import {
  C7_COMMANDS,
  C7_SUFFIX,
  CHECKED,
  PLUGINS,
  PW_DEMO,
  PW_READ,
  SB_DOCS,
  SB_FIRST_USE,
  SB_INSTALL_QUOTE,
  SB_MCP_URL,
  STRIX_NEEDS,
  STRIX_RESULTS,
  UI_ASK,
  UI_OUTPUT,
  UI_QUICK,
  c7Prompt,
  pluginFor,
  starLabel,
  type CodingId,
  type CodingPlugin,
} from "./data";

export type CodingDemoKind = "picker" | CodingId;

export function CodingDemo({ kind }: { kind: CodingDemoKind }) {
  return (
    <div className="cg mt-5 max-w-2xl space-y-3">
      <style>{CG_CSS}</style>
      {kind === "picker" && <Picker />}
      {kind === "playwright" && <PlaywrightFigure />}
      {kind === "supabase" && <SupabaseFigure />}
      {kind === "strix" && <StrixFigure />}
      {kind === "skillui" && <SkillUiFigure />}
      {kind === "context7" && <Context7Figure />}
    </div>
  );
}

/* ───────────── shared parts ───────────── */
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const BTN = `cg-press inline-flex min-h-10 items-center justify-center rounded-full border border-[var(--rule-strong)] bg-white px-4 text-[13px] font-medium text-[var(--ink)] ${FOCUS}`;
const PRIMARY = `cg-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--ink)] px-4 text-[14px] font-medium text-white ${FOCUS}`;
const LABEL = "block font-mono text-[12px] tracking-[0.04em] text-[var(--accent)]";
const RADIO_ON = "border-[var(--ink)] bg-[var(--ink)] text-white";
const RADIO_OFF = "border-[var(--rule)] bg-white text-[var(--soft)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]";
const CHIP = "inline-flex min-h-8 items-center rounded-full border border-[var(--rule-strong)] bg-white px-3 font-mono text-[12px] text-[var(--ink)]";

const two = (n: number) => String(n).padStart(2, "0");
const of5 = (id: CodingId) => `${two(PLUGINS.findIndex((p) => p.id === id) + 1)}/${two(PLUGINS.length)}`;
const hrefOf = (id: CodingId) => pluginFor(id)?.href ?? "";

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

function Source({ text, href }: { text: string; href: string }) {
  return (
    <p className="mt-2 font-mono text-[12px] leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">
      Source:{" "}
      <a href={href} target="_blank" rel="noopener noreferrer" className={`rounded-sm underline decoration-[var(--rule-strong)] underline-offset-2 hover:text-[var(--ink)] ${FOCUS}`}>
        {text}
      </a>
    </p>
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

/** One line to paste. The whole line is the button, so it is easy to tap. */
function CopyLine({ line }: { line: string }) {
  const { state, copy } = useCopy(line);
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy: ${line}`}
      className={`cg-press flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--rule)] bg-[var(--page)] px-3 py-2 text-left hover:border-[var(--rule-strong)] ${FOCUS}`}
    >
      <span className="min-w-0 font-mono text-[13px] leading-relaxed text-[var(--ink)] [overflow-wrap:anywhere]">{line}</span>
      <span className="shrink-0 font-mono text-[12px]" style={{ color: state === "done" ? "var(--accent)" : "var(--muted)" }} aria-live="polite">
        {state === "done" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </span>
    </button>
  );
}

/** A dashed line with a dot that travels along it: all the way, half way, or not at all. */
function Wire({ run }: { run: "full" | "half" | "off" }) {
  return (
    <span className="cg-line" data-run={run} aria-hidden>
      <span className="cg-rail">
        <i />
      </span>
    </span>
  );
}

/* ───────────── the picker: five names, one card ───────────── */
function Picker() {
  const [id, setId] = useState<CodingId>(PLUGINS[0].id);
  const p: CodingPlugin = pluginFor(id) ?? PLUGINS[0];
  const index = PLUGINS.findIndex((x) => x.id === p.id);
  return (
    <figure className="cg-plate p-4 sm:p-6">
      <Plate tag="start here" title="Five plugins, one card each" sub="tap a name · copy its install line" />

      <div role="radiogroup" aria-label="Plugin" className="flex flex-wrap gap-1.5">
        {PLUGINS.map((item, n) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === id}
            onClick={() => setId(item.id)}
            className={`cg-press min-h-10 rounded-full border px-3.5 font-mono text-[13px] font-medium ${FOCUS} ${item.id === id ? RADIO_ON : RADIO_OFF}`}
          >
            {n + 1}. {item.tab}
          </button>
        ))}
      </div>

      {/* five stops on a line; the marker slides to the one you picked */}
      <div className="relative mx-2 mt-4 h-3" aria-hidden>
        <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--rule-strong)]" />
        {PLUGINS.map((item, n) => (
          <span key={item.id} className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--rule-strong)]" style={{ left: `${n * 25}%` }} />
        ))}
        <span className="cg-marker absolute top-1/2 size-3 rounded-full bg-[var(--accent)]" style={{ left: `${index * 25}%` }} />
      </div>

      <div className="cg-card mt-3" aria-live="polite">
        <div key={p.id} className="cg-in">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-mono text-[12px] text-[var(--accent)]">{of5(p.id)}</span>
            <span className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)]">{p.name}</span>
          </span>
          <p className="mt-2 text-[14px] font-medium leading-snug text-[var(--ink)]">{p.job}.</p>
          <p className="mt-2 border-l-2 border-[var(--accent)] pl-3 text-[13px] leading-relaxed text-[var(--soft)]">
            <span className="text-[var(--muted)]">From its README: </span>&ldquo;{p.quote}&rdquo;
          </p>

          <span className={`${LABEL} mt-3 border-t border-[var(--rule)] pt-3`}>NEEDS BEFORE IT WORKS</span>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink)]">{p.needs}</p>

          <span className={`${LABEL} mt-3 border-t border-[var(--rule)] pt-3`}>{p.install.length ? "INSTALL · IN YOUR TERMINAL" : "INSTALL · FROM YOUR AGENT'S MARKETPLACE"}</span>
          {p.install.length ? (
            <div className="mt-2 space-y-1.5">
              {p.install.map((line) => (
                <CopyLine key={line} line={line} />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink)]">
              &ldquo;{SB_INSTALL_QUOTE}&rdquo;{" "}
              <a href={SB_DOCS} target="_blank" rel="noopener noreferrer" className={`rounded-sm font-mono text-[12px] underline decoration-[var(--rule-strong)] underline-offset-2 [overflow-wrap:anywhere] ${FOCUS}`}>
                {SB_DOCS.replace("https://", "")}
              </a>
            </p>
          )}
          <span className="mt-1.5 block text-[13px] leading-snug text-[var(--soft)]">{p.installNote}</span>

          <span className="mt-3 flex flex-wrap items-center gap-2">
            <a href={`#coding-${p.id}`} className={PRIMARY}>
              See its figure
            </a>
            <a href={p.href} target="_blank" rel="noopener noreferrer" className={`${BTN} min-h-11 rounded-lg!`}>
              Open on GitHub
            </a>
          </span>
          <span className="mt-3 flex flex-wrap items-center gap-2">
            {p.license ? <span className={CHIP}>{p.license}</span> : null}
            {p.stars ? (
              <span className={CHIP}>
                {starLabel(p.stars)} · {CHECKED}
              </span>
            ) : null}
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">Every line on a card is copied from that plugin&apos;s README, read on {CHECKED}.</figcaption>
    </figure>
  );
}

/* ───────────── figure · Playwright CLI: the README's demo, one command at a time ───────────── */
const PW_STEP_MS = 1500;

function PlaywrightFigure() {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.35, once: true });
  const reduce = useReducedMotionSafe();
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const total = PW_DEMO.length;
  useEffect(() => {
    if (!visible || reduce || !auto || step >= total) return;
    const id = setTimeout(() => setStep((s) => s + 1), PW_STEP_MS);
    return () => clearTimeout(id);
  }, [visible, reduce, auto, step, total]);
  // with reduced motion, start on the last frame instead of playing
  const shown = reduce && auto ? total : step;
  const next = () => {
    setAuto(false);
    setStep(shown >= total ? 1 : shown + 1);
  };
  const again = () => {
    setStep(0);
    setAuto(true);
  };
  return (
    <figure ref={ref} id="coding-playwright" className="cg-plate scroll-mt-24 p-4 sm:p-6">
      <Plate tag="figure 01/05" title="Four commands, one browser" sub="the README's demo · step through it" />

      <ol className="rounded-[12px] border border-[var(--ink)] bg-[var(--ink)] px-3 py-2.5" aria-label="The demo's commands">
        {PW_DEMO.map((item, n) => (
          <li key={item.command} className="flex gap-2 py-0.5 font-mono text-[12px] leading-relaxed sm:text-[13px]" style={{ color: n < shown ? "#fff" : "rgba(255,255,255,.4)", transition: "color .3s" }}>
            <span style={{ color: n === shown - 1 ? "var(--accent)" : "inherit" }}>$</span>
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {item.command}
              {n === shown - 1 ? <span className="cg-caret ml-1 inline-block h-[13px] w-[7px] translate-y-[2px] bg-white/80" aria-hidden /> : null}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-2 overflow-hidden rounded-[12px] border border-[var(--ink)] bg-white" aria-hidden>
        <div className="flex items-center gap-2 border-b border-[var(--rule)] px-3 py-2">
          <span className="flex gap-1">
            {[0, 1, 2].map((n) => (
              <span key={n} className="size-2.5 rounded-full border border-[var(--rule-strong)]" />
            ))}
          </span>
          <span className="min-w-0 flex-1 truncate rounded-full bg-[var(--page)] px-3 py-1 font-mono text-[12px] text-[var(--soft)]">{shown >= 1 ? "demo.playwright.dev/todomvc" : "about:blank"}</span>
        </div>
        <div className="relative min-h-[150px] p-3">
          {shown >= 1 ? (
            <div className="cg-in mx-auto max-w-[300px]">
              <span className="block text-center text-[22px] font-light tracking-[-0.02em] text-[var(--rule-strong)]">todos</span>
              <span className="mt-2 flex min-h-9 items-center rounded-md border px-2.5 text-[13px]" style={{ borderColor: shown === 2 ? "var(--accent)" : "var(--rule-strong)", color: shown === 2 ? "var(--ink)" : "var(--muted)", transition: "border-color .3s" }}>
                {shown === 2 ? "Buy groceries" : "What needs to be done?"}
                {shown === 2 ? <span className="cg-caret ml-0.5 inline-block h-[14px] w-[2px] bg-[var(--ink)]" /> : null}
              </span>
              {shown >= 3 ? (
                <span className="cg-in mt-1.5 flex min-h-9 items-center gap-2 rounded-md border border-[var(--rule)] px-2.5 text-[13px] text-[var(--ink)]">
                  <span className="size-3.5 rounded-full border border-[var(--rule-strong)]" />
                  Buy groceries
                </span>
              ) : null}
            </div>
          ) : (
            <span className="block pt-12 text-center font-mono text-[12px] text-[var(--muted)]">no page yet</span>
          )}
          {shown >= 4 ? (
            <>
              <span className="cg-flash pointer-events-none absolute inset-0 bg-white" />
              <span className="pointer-events-none absolute inset-2 rounded-md border-2 border-[var(--accent)]" />
              <span className="absolute bottom-3 right-3 rounded bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[12px] text-white">screenshot</span>
            </>
          ) : null}
        </div>
      </div>

      <span className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 flex-1 basis-[180px] text-[14px] font-medium leading-snug text-[var(--ink)]" aria-live="polite">
          {shown === 0 ? "Nothing has run yet." : `${shown}/${total} · ${PW_DEMO[shown - 1].after}`}
        </span>
        <span className="flex flex-wrap gap-2">
          <button type="button" className={BTN} onClick={next}>
            Run the next line
          </button>
          <button type="button" className={BTN} onClick={again}>
            Play it again
          </button>
        </span>
      </span>

      <div className="cg-card mt-3">
        <span className={LABEL}>WHEN SOMETHING BREAKS, IT CAN READ</span>
        <ul className="mt-2 space-y-2">
          {PW_READ.map((item) => (
            <li key={item.command}>
              <CopyLine line={item.command} />
              <span className="mt-1 block font-mono text-[12px] text-[var(--muted)]"># {item.comment}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        The four commands are the README&apos;s demo, and the two under them are from its command list. The browser is a drawing of what each line does.
      </figcaption>
      <Source text="microsoft/playwright-cli README" href={hrefOf("playwright")} />
    </figure>
  );
}

/* ───────────── figure · Supabase: the call stops at the MCP server until you sign in ───────────── */
function SupabaseFigure() {
  const [authed, setAuthed] = useState(false);
  return (
    <figure id="coding-supabase" className="cg-plate scroll-mt-24 p-4 sm:p-6">
      <Plate tag="figure 02/05" title="Your agent, the MCP server, your project" sub="sign in once · then the call goes through" />

      <div className="cg-card">
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 rounded-lg border border-[var(--ink)] bg-white px-2 py-1.5 text-[12px] font-semibold leading-tight text-[var(--ink)]">your agent</span>
          <Wire run={authed ? "full" : "half"} />
          <span className="flex shrink-0 items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 text-[12px] font-semibold leading-tight" style={{ borderColor: authed ? "var(--accent)" : "var(--rule-strong)", color: authed ? "var(--ink)" : "var(--muted)", transition: "border-color .3s, color .3s" }}>
            <svg viewBox="0 0 16 18" className="h-3.5 w-3" aria-hidden>
              <ellipse cx="8" cy="3.5" rx="6.5" ry="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M1.5 3.5v11c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-11M1.5 9c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            your project
          </span>
        </div>
        <span className="mt-2 block text-center font-mono text-[12px] text-[var(--muted)] [overflow-wrap:anywhere]">MCP server · {SB_MCP_URL.replace("https://", "")}</span>
        <span className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-3">
          <span className="min-w-0 flex-1 basis-[180px] text-[14px] font-medium leading-snug text-[var(--ink)]" aria-live="polite">
            {authed ? "Signed in. The agent can reach your projects, databases and Edge Functions." : "Not signed in yet. The call waits at the MCP server."}
          </span>
          <button type="button" aria-pressed={authed} className={authed ? BTN : PRIMARY} onClick={() => setAuthed((v) => !v)}>
            {authed ? "Sign out" : "Sign in and authorize"}
          </button>
        </span>
      </div>

      <p className="mt-2 border-l-2 border-[var(--accent)] pl-3 text-[13px] leading-relaxed text-[var(--ink)]">
        <span className="text-[var(--muted)]">From its README: </span>&ldquo;{SB_FIRST_USE}&rdquo;
      </p>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        A drawing of the README&apos;s first-use step. The button here signs you in to nothing. Once the real one is authorized, the agent can change real data, so start on a test project.
      </figcaption>
      <Source text="supabase-community/supabase-plugin README" href={hrefOf("supabase")} />
    </figure>
  );
}

/* ───────────── figure · Strix: the scan starts when both prerequisites are there ───────────── */
function StrixFigure() {
  const [have, setHave] = useState<boolean[]>(STRIX_NEEDS.map(() => false));
  const ready = have.every(Boolean);
  const missing = STRIX_NEEDS.filter((_, n) => !have[n]);
  return (
    <figure id="coding-strix" className="cg-plate scroll-mt-24 p-4 sm:p-6">
      <Plate tag="figure 03/05" title="Two things first, then the scan" sub="tick both · the scan line starts" />

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {STRIX_NEEDS.map((need, n) => (
          <button
            key={need}
            type="button"
            role="checkbox"
            aria-checked={have[n]}
            onClick={() => setHave((v) => v.map((x, i) => (i === n ? !x : x)))}
            className={`cg-press flex min-h-11 items-center gap-2.5 rounded-[12px] border px-3 py-1.5 text-left text-[13px] font-medium leading-snug ${FOCUS} ${have[n] ? RADIO_ON : RADIO_OFF}`}
          >
            <span className="flex size-4 shrink-0 items-center justify-center rounded border" style={{ borderColor: have[n] ? "#fff" : "var(--rule-strong)" }} aria-hidden>
              {have[n] ? <span className="size-2 rounded-sm bg-[var(--accent)]" /> : null}
            </span>
            {need}
          </button>
        ))}
      </div>

      <div className="mt-2 overflow-hidden rounded-[12px] border border-[var(--ink)] bg-white">
        <div className="border-b border-[var(--rule)] px-3 py-2 font-mono text-[12px] text-[var(--soft)]">./app-directory</div>
        <div className="relative px-3 py-3" aria-hidden>
          <span className="block space-y-2">
            {["72%", "54%", "86%", "40%", "64%", "78%"].map((w, n) => (
              <span key={n} className="block h-2 rounded-full bg-[var(--rule)]" style={{ width: w }} />
            ))}
          </span>
          <span className="cg-scan" data-on={ready}>
            <i />
          </span>
        </div>
      </div>

      <div className="cg-card mt-2" aria-live="polite">
        <span className="block text-[14px] font-medium leading-snug text-[var(--ink)]">{ready ? "Both are there. The agents go through the app." : `Still missing: ${missing.join(" · ")}`}</span>
        <span className="mt-1 block font-mono text-[12px] text-[var(--muted)] [overflow-wrap:anywhere]">{ready ? `Results are saved to ${STRIX_RESULTS}` : "strix --target ./app-directory will not get far without them"}</span>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        A drawing. It shows no findings, because none were run for this page. The two prerequisites and the results folder are the README&apos;s. Only test apps you own or are allowed to test.
      </figcaption>
      <Source text="usestrix/strix README" href={hrefOf("strix")} />
    </figure>
  );
}

/* ───────────── figure · SkillUI: a site goes in, a folder of files comes out ───────────── */
function SkillUiFigure() {
  const [run, setRun] = useState(0);
  return (
    <figure id="coding-skillui" className="cg-plate scroll-mt-24 p-4 sm:p-6">
      <Plate tag="figure 04/05" title="A site in, a folder out" sub="the README's quick start · run it again" />
      <CopyLine line={UI_QUICK[0]} />

      <div className="mt-2 grid grid-cols-1 items-stretch gap-2 sm:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-[12px] border border-[var(--ink)] bg-white" aria-hidden>
          <div className="border-b border-[var(--rule)] px-3 py-2 font-mono text-[12px] text-[var(--soft)]">notion.so</div>
          <div className="p-3">
            <span className="block h-2.5 w-1/2 rounded-full bg-[var(--ink)]" />
            <span className="mt-2 block h-1.5 w-5/6 rounded-full bg-[var(--rule-strong)]" />
            <span className="mt-1 block h-1.5 w-2/3 rounded-full bg-[var(--rule-strong)]" />
            <span className="mt-3 flex gap-1.5">
              <span className="size-5 rounded bg-[var(--ink)]" />
              <span className="size-5 rounded bg-[var(--soft)]" />
              <span className="size-5 rounded bg-[var(--rule-strong)]" />
              <span className="size-5 rounded bg-[var(--accent)]" />
            </span>
            <span className="mt-3 inline-block h-6 w-20 rounded-md border border-[var(--ink)]" />
          </div>
        </div>
        <span className="flex h-10 items-center justify-center sm:h-auto" aria-hidden>
          <span className="block w-10 rotate-90 sm:w-full sm:rotate-0">
            <Wire key={run} run="full" />
          </span>
        </span>
        <div className="cg-card">
          <span className="block font-mono text-[12px] font-semibold text-[var(--ink)]">notion-design/</span>
          <ul key={run} className="mt-1.5 space-y-1" aria-label="What it writes, at the top level">
            {UI_OUTPUT.map((name, n) => (
              <li key={name} className="cg-file flex items-center gap-2 font-mono text-[12px]" style={{ animationDelay: `${300 + n * 140}ms`, color: name === "DESIGN.md" ? "var(--accent)" : "var(--ink)" }}>
                <span className="text-[var(--rule-strong)]" aria-hidden>
                  {n === UI_OUTPUT.length - 1 ? "└" : "├"}
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="cg-card mt-2">
        <span className={LABEL}>THEN, IN THAT FOLDER</span>
        <div className="mt-2 space-y-1.5">
          <CopyLine line={UI_QUICK[1]} />
          <CopyLine line={UI_ASK} />
        </div>
        <span className="mt-1.5 block text-[13px] leading-snug text-[var(--soft)]">The first line opens Claude Code in the folder. The second is what you ask it.</span>
      </div>
      <span className="mt-3 flex justify-end">
        <button type="button" className={BTN} onClick={() => setRun((v) => v + 1)}>
          Run it again
        </button>
      </span>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">
        The command, the folder name and the eight entries are the README&apos;s. The page on the left is a sketch, not Notion&apos;s design. Use it to learn a system or on your own site.
      </figcaption>
      <Source text="amaancoderx/npxskillui README" href={hrefOf("skillui")} />
    </figure>
  );
}

/* ───────────── figure · Context7: two words at the end of a prompt change which docs the agent reads ───────────── */
function Context7Figure() {
  const [on, setOn] = useState(false);
  return (
    <figure id="coding-context7" className="cg-plate scroll-mt-24 p-4 sm:p-6">
      <Plate tag="figure 05/05" title="Which docs the agent reads" sub={`add "${C7_SUFFIX}" · see what changes`} />

      <div className="rounded-[12px] border border-[var(--ink)] bg-[var(--ink)] px-3 py-2.5 font-mono text-[13px] leading-relaxed text-white [overflow-wrap:anywhere]">
        <span className="text-[var(--accent)]">&gt;</span> {c7Prompt(false)}
        {on ? <span className="cg-in ml-1.5 inline-block rounded bg-[var(--accent)] px-1.5 text-white">{C7_SUFFIX}</span> : null}
        <span className="cg-caret ml-1 inline-block h-[14px] w-[7px] translate-y-[2px] bg-white/80" aria-hidden />
      </div>

      <span className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" role="switch" aria-checked={on} onClick={() => setOn((v) => !v)} className={`${on ? BTN : PRIMARY} min-h-11`}>
          {on ? `Remove "${C7_SUFFIX}"` : `Add "${C7_SUFFIX}"`}
        </button>
      </span>

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" aria-hidden>
        <div className="cg-doc cg-strike" data-on={on}>
          <span className="block font-mono text-[12px] text-[var(--muted)]">from the model&apos;s memory</span>
          <span className="mt-0.5 block text-[14px] font-semibold text-[var(--ink)]">docs for an older version</span>
          <span className="mt-2 block space-y-1.5">
            {["88%", "70%", "80%"].map((w, n) => (
              <span key={n} className="block h-1.5 rounded-full bg-[var(--rule-strong)]" style={{ width: w }} />
            ))}
          </span>
        </div>
        <div className="cg-doc cg-fresh" data-on={on}>
          <span className="block font-mono text-[12px]" style={{ color: on ? "var(--accent)" : "var(--muted)" }}>
            from the source · through Context7
          </span>
          <span className="mt-0.5 block text-[14px] font-semibold text-[var(--ink)]">docs for the version you use</span>
          <span className="mt-2 block space-y-1.5">
            {["82%", "92%", "64%"].map((w, n) => (
              <span key={n} className="block h-1.5 rounded-full" style={{ width: w, background: on ? "var(--ink)" : "var(--rule-strong)", transition: "background-color .3s" }} />
            ))}
          </span>
        </div>
      </div>
      <span className="mt-2 block text-[14px] font-medium leading-snug text-[var(--ink)]" aria-live="polite">
        {on ? "With it: the agent is handed up-to-date, version-specific docs." : "Without it: the agent answers from what it remembers."}
      </span>

      <div className="cg-card mt-3">
        <span className={LABEL}>THE README&apos;S EXAMPLE</span>
        <div className="mt-2">
          <CopyLine line={c7Prompt(true)} />
        </div>
        <span className={`${LABEL} mt-3 border-t border-[var(--rule)] pt-3`}>THE CLI&apos;S TWO COMMANDS</span>
        <ul className="mt-2 space-y-1">
          {C7_COMMANDS.map((command) => (
            <li key={command} className="font-mono text-[13px] text-[var(--ink)] [overflow-wrap:anywhere]">
              {command}
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">The two cards are a drawing of the idea. The prompt, the two words and the commands are the README&apos;s.</figcaption>
      <Source text="upstash/context7 README" href={hrefOf("context7")} />
    </figure>
  );
}

const CG_CSS = `
.cg{--page:#f3f4f1;--ink:#15171a;--soft:#4a4f56;--muted:#6f747b;--rule:#dcded9;--rule-strong:#c4c7c2;--accent:#d77757;--tint:rgba(215,119,87,.10)}
.cg-plate{border-radius:18px;background-color:var(--page);background-image:linear-gradient(to right,rgba(21,23,26,.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(21,23,26,.045) 1px,transparent 1px);background-size:24px 24px;box-shadow:0 0 0 1px var(--rule)}
.cg-card{border-radius:12px;border:1px solid var(--rule);background:#fff;padding:10px 12px}
.cg-press{transition:transform .45s cubic-bezier(.34,1.56,.64,1),border-color .2s,opacity .2s,color .2s,background-color .2s}
.cg-press:active:not(:disabled){transform:scale(.97)}
.cg-in{animation:cg-in .35s cubic-bezier(.22,1,.36,1)}
.cg-file{animation:cg-in .35s cubic-bezier(.22,1,.36,1) both}
@keyframes cg-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.cg-marker{transform:translate(-50%,-50%);box-shadow:0 0 0 3px rgba(215,119,87,.2);transition:left .45s cubic-bezier(.22,1,.36,1)}
.cg-caret{animation:cg-caret 1s steps(1) infinite}
@keyframes cg-caret{50%{opacity:0}}
.cg-flash{animation:cg-flash .7s ease-out both}
@keyframes cg-flash{from{opacity:.9}to{opacity:0}}
.cg-line{position:relative;display:block;flex:1;min-width:24px;height:12px}
.cg-line::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px dashed var(--rule-strong)}
.cg-line[data-run="full"]::before{border-top-color:var(--accent)}
.cg-rail{position:absolute;top:0;bottom:0;left:0;right:8px}
.cg-rail i{position:absolute;left:0;top:2px;width:8px;height:8px;border-radius:50%;background:var(--accent)}
.cg-line[data-run="full"] .cg-rail{animation:cg-full 2.2s cubic-bezier(.45,0,.2,1) infinite alternate}
.cg-line[data-run="half"] .cg-rail{animation:cg-half 1.6s cubic-bezier(.45,0,.2,1) infinite alternate}
.cg-line[data-run="half"] .cg-rail i{background:var(--muted)}
.cg-line[data-run="off"] .cg-rail i{opacity:0}
@keyframes cg-full{from{transform:translateX(0)}to{transform:translateX(100%)}}
@keyframes cg-half{from{transform:translateX(0)}to{transform:translateX(46%)}}
.cg-scan{position:absolute;inset:0;opacity:0;transition:opacity .3s}
.cg-scan i{position:absolute;left:0;right:0;top:0;height:2px;background:var(--accent);box-shadow:0 0 0 3px rgba(215,119,87,.16)}
.cg-scan[data-on="true"]{opacity:1;animation:cg-scan 2.6s cubic-bezier(.45,0,.2,1) infinite alternate}
@keyframes cg-scan{from{transform:translateY(0)}to{transform:translateY(calc(100% - 2px))}}
.cg-doc{position:relative;border-radius:12px;border:1px solid var(--rule);background:#fff;padding:10px 12px;transition:border-color .3s,background-color .3s,opacity .3s,box-shadow .3s}
.cg-strike::after{content:"";position:absolute;left:6%;right:6%;top:50%;border-top:2px solid var(--accent);transform:rotate(-7deg) scaleX(0);transform-origin:left center;transition:transform .45s cubic-bezier(.22,1,.36,1)}
.cg-strike[data-on="true"]{opacity:.55}
.cg-strike[data-on="true"]::after{transform:rotate(-7deg) scaleX(1)}
.cg-fresh[data-on="false"]{opacity:.55}
.cg-fresh[data-on="true"]{border-color:var(--accent);background:var(--tint);box-shadow:0 0 0 3px rgba(215,119,87,.14)}
@media (prefers-reduced-motion:reduce){
.cg-in,.cg-file,.cg-caret,.cg-flash,.cg-line[data-run] .cg-rail,.cg-scan[data-on="true"]{animation:none}
.cg-flash{opacity:0}
.cg-line[data-run="full"] .cg-rail{transform:translateX(100%)}
.cg-line[data-run="half"] .cg-rail{transform:translateX(46%)}
.cg-scan[data-on="true"]{transform:translateY(45%)}
.cg-press,.cg-marker,.cg-doc,.cg-strike::after{transition:none}
}
`;
