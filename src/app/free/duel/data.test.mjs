// Run: npm test  (node --test; Node strips the types from data.ts, so no test runner is installed)
// These pin the page's facts to the source repo (README.md, skills/duel/SKILL.md, skills/duel/references/protocol.md,
// examples/pricing.packet.json and skills/duel/scripts/duel.py of github.com/Jakeschincariol/duel-skill, MIT)
// and to the wiring in src/lib/free.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COST,
  DUEL_KINDS,
  EXAMPLE,
  INSTALL,
  LEDGER,
  REPO,
  STEPS,
  USAGE,
  breakEvenPct,
  duelSteps,
} from "./data.ts";
import { getDrop, getDropByNumber, getDrops } from "../../../lib/free.ts";

const SLUG = "86-duel-skill";

test("every link goes to the author's repo", () => {
  assert.equal(REPO, "https://github.com/Jakeschincariol/duel-skill");
});

test("the install lines are the README's, verbatim", () => {
  assert.equal(
    INSTALL.paste,
    "https://github.com/Jakeschincariol/duel-skill\n\nInstall this skill, then confirm /duel is available. Do not run a paid duel yet.",
  );
  assert.equal(
    INSTALL.manual,
    "git clone https://github.com/Jakeschincariol/duel-skill.git\nmkdir -p ~/.claude/skills\ncp -R duel-skill/skills/duel ~/.claude/skills/duel",
  );
  assert.deepEqual(INSTALL.plugin, ["/plugin marketplace add Jakeschincariol/duel-skill", "/plugin install duel-skill@duel-skill"]);
});

test("the usage lines are the README's 'Use it' block, in its order", () => {
  assert.deepEqual(USAGE, [
    "/duel",
    "/duel --quick",
    "/duel --manual --quick",
    "/duel --rounds 2 Should I raise my coaching price from $500 to $700?",
    "Duel this with ChatGPT.",
    "Face off this answer.",
  ]);
});

test("the cost facts: free MIT skill, default critic gpt-6-astra, up to 3 calls, --quick makes 1", () => {
  assert.equal(COST.license, "MIT");
  assert.equal(COST.defaultCritic, "gpt-6-astra");
  assert.equal(COST.maxCalls, 3);
  assert.equal(COST.quickCalls, 1);
  assert.equal(COST.pricing, "https://openai.com/api/pricing/");
  assert.match(COST.friendlyName, /not your ChatGPT app or subscription/);
});

test("the four steps are the README's, in order, with its words", () => {
  assert.deepEqual(
    STEPS.map((s) => s.name),
    ["Prepare", "Challenge", "Defend and revise", "Return the result"],
  );
  assert.equal(
    STEPS[1].text,
    "The OpenAI critic identifies specific weaknesses, counterexamples, missing evidence, and conditions that could change the answer.",
  );
});

test("the ledger has the README's four statuses, in its order", () => {
  assert.deepEqual(LEDGER.map((l) => l.status), ["retained", "revised", "dropped", "unresolved"]);
});

test("the example is examples/pricing.packet.json: the $500 to $700 question and claims C1 to C3 verbatim", () => {
  assert.match(EXAMPLE.task, /^Should I raise my monthly coaching price from \$500 to \$700\?/);
  assert.equal(EXAMPLE.round, 1);
  assert.deepEqual(EXAMPLE.history, []);
  assert.deepEqual(EXAMPLE.claims.map((c) => c.id), ["C1", "C2", "C3"]);
  assert.equal(
    EXAMPLE.claims[2].text,
    "The revenue threshold alone cannot establish whether the price increase will improve profit or client outcomes.",
  );
  assert.match(EXAMPLE.context, /^Illustrative offline example only\./);
});

test("the page never writes a critic reply or a status for the example claims", () => {
  assert.equal("critic" in EXAMPLE, false);
  for (const c of EXAMPLE.claims) assert.equal("status" in c, false, c.id);
});

test("the answer's break-even is 500 / 700 = 71.43 %, as protocol.md works it", () => {
  assert.equal(breakEvenPct(500, 700).toFixed(2), "71.43");
});

test("a duel is Prepare, then one Challenge and Defend per round, then the Result; rounds stay 1 to 3", () => {
  assert.deepEqual(
    duelSteps(1).map((s) => s.kind),
    ["prepare", "challenge", "defend", "result"],
  );
  assert.deepEqual(
    duelSteps(3).map((s) => `${s.kind}${s.round ?? ""}`),
    ["prepare", "challenge1", "defend1", "challenge2", "defend2", "challenge3", "defend3", "result"],
  );
  for (const n of [1, 2, 3]) assert.equal(duelSteps(n).filter((s) => s.kind === "challenge").length, n);
  assert.equal(duelSteps(9).filter((s) => s.kind === "challenge").length, 3);
  assert.equal(duelSteps(0).filter((s) => s.kind === "challenge").length, 1);
  assert.equal(duelSteps(Number.NaN).filter((s) => s.kind === "challenge").length, 3);
});

test("each Challenge is one billed OpenAI call, counted as the run goes", () => {
  const steps = duelSteps(3);
  assert.deepEqual(
    steps.map((s) => s.callsSoFar),
    [0, 1, 1, 2, 2, 3, 3, 3],
  );
});

test("/free/86 opens this page with the reel's keyword, before 82 in the list", () => {
  const drop = getDropByNumber("86");
  assert.equal(drop?.slug, SLUG);
  assert.equal(drop?.keyword, "FACE OFF");
  const order = getDrops().map((d) => d.number);
  assert.ok(order.indexOf(86) < order.indexOf(82));
  assert.deepEqual(getDrop(SLUG)?.tools.map((t) => t.href), [REPO]);
});

test("the two figures sit on the first two chapters: the duel, then the cost", () => {
  const chapters = getDrop(SLUG)?.about?.chapters ?? [];
  assert.deepEqual([...DUEL_KINDS], ["stepper", "cost"]);
  assert.deepEqual(chapters.slice(0, 2).map((c) => c.duel), [...DUEL_KINDS]);
  assert.ok(chapters.length > 2);
  assert.ok(chapters.slice(2).every((c) => c.duel === undefined));
});

test("the setup chapter carries the README's install lines and plugin lines to copy", () => {
  const chapters = getDrop(SLUG)?.about?.chapters ?? [];
  const blocks = chapters.flatMap((c) => c.code ?? []).map((b) => b.body);
  assert.ok(blocks.includes(INSTALL.paste));
  assert.ok(blocks.includes(INSTALL.manual));
  const commands = chapters.flatMap((c) => c.commands ?? []);
  for (const line of INSTALL.plugin) assert.ok(commands.includes(line), line);
  for (const line of USAGE) assert.ok(commands.includes(line), line);
});

test("the cost is said up front, and the example is labelled as not a live duel", () => {
  const drop = getDrop(SLUG);
  const top = JSON.stringify([drop?.description, drop?.about?.intro]);
  assert.match(top, /billed per use/);
  assert.match(top, /OpenAI API/);
  const text = JSON.stringify(drop);
  assert.match(text, /illustrative example from the README, not a live duel/);
  assert.match(text, /not your ChatGPT app or subscription/);
  assert.match(text, /never paste it into chat/i);
  assert.match(text, /no neutral judge/i);
});

test("the page names no private path or company and makes no time claims", () => {
  const text = JSON.stringify(getDrop(SLUG));
  assert.equal(/just released|right now|this week|brand new|guaranteed/i.test(text), false);
  assert.equal(/\/Users\/|Obsidian|\btps\b|tetty/i.test(text), false);
});
