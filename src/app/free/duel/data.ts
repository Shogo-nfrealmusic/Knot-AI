// /free/86 (the Duel skill, also called Face Off): the facts behind the page. Every line is from the repo
// github.com/Jakeschincariol/duel-skill (MIT): README.md, skills/duel/SKILL.md, skills/duel/references/protocol.md,
// examples/pricing.packet.json and skills/duel/scripts/duel.py. src/app/free/duel/data.test.mjs keeps them word for word.
// The example is the README's illustrative packet, not a live duel: this page never writes a critic's reply or a claim status.

export const REPO = "https://github.com/Jakeschincariol/duel-skill";

export type DuelKind = "stepper" | "cost";
/** the figures in chapter order (src/lib/free.ts puts them on the first two chapters) */
export const DUEL_KINDS: readonly DuelKind[] = ["stepper", "cost"];

export const INSTALL = {
  /** README: "Paste this into Claude Code:" */
  paste: "https://github.com/Jakeschincariol/duel-skill\n\nInstall this skill, then confirm /duel is available. Do not run a paid duel yet.",
  /** README: "Or install manually:" */
  manual: "git clone https://github.com/Jakeschincariol/duel-skill.git\nmkdir -p ~/.claude/skills\ncp -R duel-skill/skills/duel ~/.claude/skills/duel",
  /** README: "Or install as a Claude Code plugin:" (plugin installs use /duel-skill:duel) */
  plugin: ["/plugin marketplace add Jakeschincariol/duel-skill", "/plugin install duel-skill@duel-skill"],
};

/** README: "Use it" */
export const USAGE = [
  "/duel",
  "/duel --quick",
  "/duel --manual --quick",
  "/duel --rounds 2 Should I raise my coaching price from $500 to $700?",
  "Duel this with ChatGPT.",
  "Face off this answer.",
];

export const COST = {
  license: "MIT",
  /** duel.py DEFAULT_MODEL; README: set DUEL_OPENAI_MODEL or pass --model to change it */
  defaultCritic: "gpt-6-astra",
  /** README: "The normal run makes up to three critic calls; --quick makes one." */
  maxCalls: 3,
  quickCalls: 1,
  pricing: "https://openai.com/api/pricing/",
  friendlyName: "“ChatGPT” is only the friendly name: the critic runs through the OpenAI API, not your ChatGPT app or subscription.",
};

/** README: the four numbered steps of "Use it", verbatim */
export const STEPS = [
  { name: "Prepare", text: "Claude captures the task, answer, relevant context, and claims in a focused packet." },
  {
    name: "Challenge",
    text: "The OpenAI critic identifies specific weaknesses, counterexamples, missing evidence, and conditions that could change the answer.",
  },
  { name: "Defend and revise", text: "Claude addresses the objections, updates its answer, and carries the debate forward to the next round." },
  {
    name: "Return the result",
    text: "You get the revised answer and a claim ledger: retained, revised, dropped, or unresolved. Claims keep stable IDs so concessions remain visible.",
  },
];

/** SKILL.md: how Claude answers each objection in the Defend step */
export const DEFEND_RULES = [
  "Concede mistakes and revise the answer when evidence warrants it.",
  "Defend correct claims with calculations, supplied evidence, or sources you actually checked. A fluent critique is not evidence.",
  "Preserve uncertainties instead of inventing facts to end the disagreement.",
];

/** README's four ledger statuses, with what each one means for a claim */
export const LEDGER = [
  { status: "retained", means: "The claim held up and stays." },
  { status: "revised", means: "The claim changed after an objection, under the same ID." },
  { status: "dropped", means: "The claim was conceded and removed." },
  { status: "unresolved", means: "The disagreement remains and is shown, not hidden." },
] as const;

export type Claim = { id: string; text: string };

/** examples/pricing.packet.json, verbatim. README: "The example packet is illustrative offline input, not a live duel or a model verdict." */
export const EXAMPLE: { task: string; answer: string; round: number; history: never[]; context: string; claims: Claim[] } = {
  task: "Should I raise my monthly coaching price from $500 to $700? Give a practical recommendation and identify what evidence I should collect before rolling it out.",
  answer:
    "Test $700 with new prospects before raising all existing clients. At unchanged cost per client and with no capacity effects, retaining more than 5/7 (about 71.4%) of the client count would increase gross monthly revenue relative to $500. That calculation is a revenue threshold, not a prediction of retention or proof that profit will rise. Track qualified leads, conversion rate, cancellations, delivery cost, and client outcomes during a small pilot. If the pilot supports the higher price, consider a clearly communicated transition for existing clients. Do not set a rollout date until the available evidence is adequate for the decision.",
  round: 1,
  history: [],
  context:
    "Illustrative offline example only. No actual customer data, live model critique, or verified business recommendation is included. Assume the price is per client per month. Current client count, acquisition costs, demand, capacity, retention, and willingness to pay are unknown.",
  claims: [
    {
      id: "C1",
      text: "Testing $700 with new prospects before changing existing clients' prices is a reasonable first step given the missing demand and retention evidence.",
    },
    {
      id: "C2",
      text: "For the same comparison period, gross revenue at $700 is higher than at $500 if the paying client count stays above 5/7 of its original level, assuming all compared clients pay the respective full prices.",
    },
    { id: "C3", text: "The revenue threshold alone cannot establish whether the price increase will improve profit or client outcomes." },
  ],
};

/** protocol.md's worked example: revenue breaks even at old / new price retention (500 / 700 ≈ 71.43 %) */
export const breakEvenPct = (oldPrice: number, newPrice: number) => (oldPrice / newPrice) * 100;

export type DuelStep = { kind: "prepare" | "challenge" | "defend" | "result"; round?: number; callsSoFar: number };

/** Rounds as the skill takes them: 1 to 3, default 3 (--quick is 1). */
export function clampRounds(n: number) {
  if (!Number.isFinite(n)) return COST.maxCalls;
  return Math.min(COST.maxCalls, Math.max(1, Math.round(n)));
}

/** Prepare, then one Challenge (one billed OpenAI call) and one Defend per round, then the Result. */
export function duelSteps(rounds: number): DuelStep[] {
  const n = clampRounds(rounds);
  const steps: DuelStep[] = [{ kind: "prepare", callsSoFar: 0 }];
  for (let r = 1; r <= n; r++) {
    steps.push({ kind: "challenge", round: r, callsSoFar: r });
    steps.push({ kind: "defend", round: r, callsSoFar: r });
  }
  steps.push({ kind: "result", callsSoFar: n });
  return steps;
}
