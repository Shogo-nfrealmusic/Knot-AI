"use client";

// /free/86 (the Duel skill): a round stepper on the README's example packet — pick how many rounds, then click through
// Prepare → Challenge → Defend and revise → Result and watch the billed OpenAI calls count up — and a small cost figure.
// It never writes a critic's reply or gives the example claims a status: those only exist in a real run.
// Same language as /free/67–82: paper plate on a grid, ink lines, one accent (orange), calm motion. Labels are 12px or more.

import { useEffect, useState, type ReactNode } from "react";
import { COST, DEFEND_RULES, EXAMPLE, LEDGER, STEPS, breakEvenPct, duelSteps, type DuelKind, type DuelStep } from "./data";

export type DuelDemoKind = DuelKind;

export function DuelDemo({ kind }: { kind: DuelDemoKind }) {
  return <div className="mt-5 max-w-2xl space-y-3">{kind === "stepper" ? <Stepper /> : <Cost />}</div>;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

/** 0 → 1 over `ms` each time `key` changes; jumps to 1 when the viewer prefers reduced motion. */
function useProgress(key: string, ms: number) {
  // progress is stored with the key it belongs to, so a new key reads as 0 without a reset inside the effect
  const [state, setState] = useState({ key: "", p: 0 });
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const e = reduce ? 1 : Math.min(1, (now - start) / ms);
      setState({ key, p: e });
      if (e < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key, ms]);
  return state.key === key ? state.p : 0;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const MODES = [
  { rounds: 3, label: "/duel", note: "up to 3 rounds" },
  { rounds: 2, label: "/duel --rounds 2", note: "up to 2 rounds" },
  { rounds: 1, label: "/duel --quick", note: "1 round" },
];

const stepName = (s: DuelStep) =>
  s.kind === "prepare" ? STEPS[0].name : s.kind === "challenge" ? `${STEPS[1].name} ${s.round}` : s.kind === "defend" ? `Defend ${s.round}` : "Result";

function Stepper() {
  const [rounds, setRounds] = useState(3);
  const [i, setI] = useState(0);
  const steps = duelSteps(rounds);
  const step = steps[Math.min(i, steps.length - 1)];
  const p = useProgress(`${rounds}-${i}`, 900);
  const pick = (r: number) => {
    setRounds(r);
    setI(0);
  };
  return (
    <div className="rounded-xl border border-[var(--rule-strong)] bg-white p-4">
      <span className="block font-mono text-[12px] text-[var(--accent)]">Illustrative example from the README, not a live duel</span>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Rounds">
        {MODES.map((m) => (
          <button
            key={m.rounds}
            type="button"
            role="radio"
            aria-checked={m.rounds === rounds}
            onClick={() => pick(m.rounds)}
            className={`min-h-10 rounded-full border px-3 font-mono text-[12px] ${FOCUS} ${m.rounds === rounds ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--rule)] bg-white text-[var(--soft)] hover:border-[var(--rule-strong)]"}`}
          >
            {m.label} · {m.note}
          </button>
        ))}
      </div>

      <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Steps">
        {steps.map((s, k) => (
          <li key={`${s.kind}${s.round ?? ""}`}>
            <button
              type="button"
              onClick={() => setI(k)}
              aria-current={k === i ? "step" : undefined}
              className={`min-h-9 rounded-md border px-2 font-mono text-[12px] ${FOCUS} ${k === i ? "border-[var(--accent)] text-[var(--ink)]" : k < i ? "border-[var(--rule-strong)] text-[var(--soft)]" : "border-[var(--rule)] text-[var(--muted)]"}`}
            >
              {stepName(s)}
            </button>
          </li>
        ))}
      </ol>

      <Wire step={step} p={p} />

      <div key={`${rounds}-${i}`} className="mt-3 min-h-[260px] rounded-lg border border-[var(--rule)] bg-[var(--page)] p-3" style={{ opacity: 0.35 + 0.65 * ease(p), transform: `translateY(${(1 - ease(p)) * 6}px)` }} aria-live="polite">
        {step.kind === "prepare" ? <Prepare /> : step.kind === "challenge" ? <Challenge round={step.round ?? 1} /> : step.kind === "defend" ? <Defend round={step.round ?? 1} last={step.round === rounds} /> : <Result />}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className={`min-h-10 rounded-full border border-[var(--rule)] px-4 font-mono text-[12px] text-[var(--soft)] disabled:opacity-40 ${FOCUS}`}>
          Back
        </button>
        <span className="text-center font-mono text-[12px] text-[var(--soft)]">
          OpenAI API calls: <span className="text-[var(--accent)]">{step.callsSoFar}</span> of up to {rounds} · billed per use
        </span>
        <button type="button" onClick={() => setI(Math.min(steps.length - 1, i + 1))} disabled={i === steps.length - 1} className={`min-h-10 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-4 font-mono text-[12px] text-white disabled:opacity-40 ${FOCUS}`}>
          Next
        </button>
      </div>
    </div>
  );
}

/** Claude on the left, the OpenAI critic on the right; the packet travels right on a Challenge and back on a Defend. */
function Wire({ step, p }: { step: DuelStep; p: number }) {
  const moving = step.kind === "challenge" || step.kind === "defend";
  const x = step.kind === "challenge" ? ease(p) : step.kind === "defend" ? 1 - ease(p) : 0;
  const end = (label: string, sub: string, on: boolean) => (
    <span className={`shrink-0 rounded-md border px-2 py-1 text-center ${on ? "border-[var(--ink)]" : "border-[var(--rule)]"}`}>
      <span className="block font-mono text-[12px] text-[var(--ink)]">{label}</span>
      <span className="block font-mono text-[12px] text-[var(--muted)]">{sub}</span>
    </span>
  );
  return (
    <div className="mt-4 flex items-center gap-2" aria-hidden="true">
      {end("Claude", "defender", step.kind !== "challenge")}
      <span className="relative h-px flex-1 bg-[var(--rule-strong)]">
        {moving ? <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]" style={{ left: `${x * 100}%` }} /> : null}
      </span>
      {end("OpenAI critic", COST.defaultCritic, step.kind === "challenge")}
    </div>
  );
}

const Label = ({ children }: { children: ReactNode }) => <span className="block font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--muted)]">{children}</span>;

function ClaimList({ status }: { status?: boolean }) {
  return (
    <ul className="mt-1 space-y-2">
      {EXAMPLE.claims.map((c) => (
        <li key={c.id} className="flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink)]">
          <span className="mt-0.5 shrink-0 rounded border border-[var(--rule-strong)] px-1 font-mono text-[12px]">{c.id}</span>
          <span className="min-w-0 flex-1">{c.text}</span>
          {status ? <span className="mt-0.5 shrink-0 rounded border border-dashed border-[var(--rule-strong)] px-1.5 font-mono text-[12px] text-[var(--muted)]">set by the run</span> : null}
        </li>
      ))}
    </ul>
  );
}

function Prepare() {
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-[var(--soft)]">{STEPS[0].text}</p>
      <div>
        <Label>Task</Label>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">{EXAMPLE.task}</p>
      </div>
      <div>
        <Label>Answer</Label>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">{EXAMPLE.answer}</p>
      </div>
      <div>
        <Label>Claims, with stable IDs</Label>
        <ClaimList />
      </div>
    </div>
  );
}

function Challenge({ round }: { round: number }) {
  const later = round === 2 ? "The second pass challenges the defense and revision." : round === 3 ? "The third checks the near-final answer for remaining consequential errors." : null;
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-[var(--soft)]">{STEPS[1].text}</p>
      <ul className="space-y-1 border-l-2 border-[var(--accent)] pl-3 text-[13px] leading-relaxed text-[var(--ink)]">
        <li>One request to the OpenAI API: the packet and the critic instructions, nothing else from your project.</li>
        <li>
          Sent with <code className="font-mono text-[12px]">store: false</code>, no tools, no automatic retries.
        </li>
        {round > 1 ? <li>Round {round} sends the latest answer and the complete ordered history of earlier critiques and responses.</li> : null}
        {later ? <li>{later}</li> : null}
      </ul>
      <div className="rounded-lg border border-dashed border-[var(--rule-strong)] bg-white p-3">
        <Label>Critic&apos;s reply</Label>
        <p className="mt-1 text-[13px] text-[var(--muted)]">In a real run the critic&apos;s actual text lands here. This page does not make one up.</p>
      </div>
    </div>
  );
}

function Defend({ round, last }: { round: number; last: boolean }) {
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-[var(--soft)]">{STEPS[2].text}</p>
      <ul className="space-y-1 border-l-2 border-[var(--accent)] pl-3 text-[13px] leading-relaxed text-[var(--ink)]">
        {DEFEND_RULES.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {round === 1 ? (
        <p className="text-[13px] leading-relaxed text-[var(--soft)]">
          A check anyone can run, from the answer itself: revenue breaks even at 500 / 700 ={" "}
          <span className="font-mono text-[var(--ink)]">{breakEvenPct(500, 700).toFixed(2)} %</span> of clients kept, before costs or new demand.
        </p>
      ) : null}
      <p className="text-[13px] text-[var(--muted)]">{last ? "That was the last round you allowed. Next: the result." : "A run can end early if the critique adds nothing substantive."}</p>
    </div>
  );
}

function Result() {
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-[var(--soft)]">{STEPS[3].text}</p>
      <div>
        <Label>Claim ledger</Label>
        <ClaimList status />
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {LEDGER.map((l) => (
          <div key={l.status} className="rounded-md border border-[var(--rule)] bg-white px-2 py-1.5">
            <span className="block font-mono text-[12px] text-[var(--accent)]">{l.status}</span>
            <span className="block text-[13px] text-[var(--ink)]">{l.means}</span>
          </div>
        ))}
      </div>
      <p className="text-[13px] text-[var(--muted)]">Claude writes the final synthesis. There is no neutral judge, and surviving a debate does not prove an answer right.</p>
    </div>
  );
}

const COST_ROWS = [
  { line: "/duel", calls: COST.maxCalls, note: `up to ${COST.maxCalls} critic calls` },
  { line: "/duel --quick", calls: COST.quickCalls, note: `${COST.quickCalls} critic call` },
  { line: "/duel --manual", calls: 0, note: "no API call: you paste another model's critique yourself" },
];

function Cost() {
  const p = useProgress("cost", 1200);
  return (
    <div className="rounded-xl border border-[var(--rule-strong)] bg-white p-4">
      <span className="block font-mono text-[12px] text-[var(--accent)]">Skill: free ({COST.license}) · critic: OpenAI API, billed per use</span>
      <ul className="mt-3 space-y-3">
        {COST_ROWS.map((r) => (
          <li key={r.line} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <span className="min-w-0">
              <span className="block font-mono text-[13px] text-[var(--ink)]">{r.line}</span>
              <span className="block text-[13px] text-[var(--soft)]">{r.note}</span>
            </span>
            <span className="flex gap-1" aria-label={`${r.calls} billed OpenAI calls at most`}>
              {Array.from({ length: COST.maxCalls }, (_, k) => {
                const on = k < r.calls && p * COST.maxCalls > k;
                return <span key={k} className={`size-4 rounded-sm border ${on ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--rule-strong)] bg-white"}`} />;
              })}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--soft)]">{COST.friendlyName} Actual cost depends on the model and the amount of text sent and returned.</p>
    </div>
  );
}
