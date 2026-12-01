// Run: npm test  (node --test; Node strips the types from the .ts files, so no test runner is installed)
// These pin the page's facts: the three uses in the reel's order, the official lines word for word,
// which part of the window each use touches, the starting prompts, the sources, and the wiring in src/lib/free.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DOCS_EXAMPLE_PROMPT,
  HONEST_LINE,
  MOD_FILES,
  MOD_REGIONS,
  MOD_SOURCES,
  MOD_USES,
  MODS_KINDS,
  PROMPT_LABEL,
  SAFETY_QUOTES,
  WHAT_QUOTE,
  HOW_QUOTE,
  modUseFor,
  plainQuote,
  quoteParts,
  regionLabel,
} from "./data.ts";
import { getDrop, getDropByNumber, getDrops } from "../../../lib/free.ts";

const SLUG = "91-claude-mods";

/** Every string of a value, joined: rich text parts ({ text } / { code }) read as their text. */
const flat = (value) => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(flat).join("");
  if (value && typeof value === "object") {
    if (typeof value.code === "string") return value.code;
    if (typeof value.text === "string" && typeof value.href === "string") return value.text;
    return Object.values(value).map(flat).join("\n");
  }
  return "";
};

test("the three uses, in the reel's order", () => {
  assert.deepEqual(
    MOD_USES.map((u) => u.id),
    ["sessions", "interface", "model"],
  );
  assert.equal(modUseFor("interface")?.id, "interface");
  assert.equal(modUseFor("nope"), undefined);
});

test("the official lines are the docs', word for word", () => {
  assert.equal(WHAT_QUOTE, "A mod is a plugin that changes how Claude Code looks and behaves.");
  assert.equal(HOW_QUOTE, "Describe the mod you want in an interactive Claude Code session, and Claude writes it.");
  assert.equal(
    modUseFor("sessions").quote,
    "A mod can send a plain-text message to another of your sessions, to one of this session's subagents, or to a teammate in its agent team.",
  );
  assert.equal(
    modUseFor("interface").quote,
    "Draw an interface you can use: a pane beside the transcript or a band above the prompt, with tabs, buttons, and text fields.",
  );
  assert.equal(
    modUseFor("model").quote,
    "To send a request to a different model, pass `next` the event with `model` changed, as in `yield* next({ ...e, model: 'haiku' })`.",
  );
  assert.deepEqual([...SAFETY_QUOTES], ["Mods aren't sandboxed.", "Install mods only from authors and marketplaces you trust."]);
  assert.equal(DOCS_EXAMPLE_PROMPT, "make a mod that shows the current git branch above the prompt");
});

test("each use links the docs page its line is on", () => {
  assert.equal(modUseFor("sessions").source.href, "https://code.claude.com/docs/en/plugins/mods/api");
  assert.equal(modUseFor("interface").source.href, "https://code.claude.com/docs/en/plugins/mods/overview");
  assert.equal(modUseFor("model").source.href, "https://code.claude.com/docs/en/plugins/mods/events");
});

test("each use highlights the part of the window it touches, and never the prompt", () => {
  assert.deepEqual(modUseFor("sessions").touches, ["transcript", "peer"]);
  assert.deepEqual(modUseFor("interface").touches, ["pane", "band"]);
  assert.deepEqual(modUseFor("model").touches, ["route"]);
  for (const u of MOD_USES) {
    assert.equal(u.touches.includes("prompt"), false, u.id);
    for (const r of u.touches) assert.ok(MOD_REGIONS.includes(r), r);
  }
  assert.deepEqual([...MOD_REGIONS], ["transcript", "pane", "band", "prompt", "status", "peer", "route"]);
  assert.equal(regionLabel("band"), "band above the prompt");
  assert.equal(regionLabel("pane"), "pane");
});

test("the honest notes keep the limits", () => {
  assert.match(modUseFor("sessions").note, /v2\.1\.224/);
  assert.match(modUseFor("sessions").note, /without a mod/);
  assert.match(modUseFor("sessions").note, /Plain text only/);
  assert.match(modUseFor("interface").note, /"pane", not "dashboard"/);
  for (const sample of ["token-weather", "blast-radius", "replay-theater"]) assert.ok(modUseFor("interface").note.includes(sample), sample);
  assert.match(modUseFor("model").note, /no official example/);
  assert.match(modUseFor("model").note, /billed too/);
  assert.match(modUseFor("model").note, /v2\.1\.309/);
});

test("the starting prompts are plain asks, labelled as not tested", () => {
  assert.equal(PROMPT_LABEL, "Starting prompt · not tested by me");
  for (const u of MOD_USES) {
    assert.ok(u.prompt.startsWith("make a mod that "), u.id);
    // there is no /mod command; a prompt must not look like one
    assert.equal(/(^|\s)\/mod(\s|$)/.test(u.prompt), false, u.id);
  }
  assert.match(modUseFor("sessions").prompt, /plain-text message to another of my sessions/);
  assert.match(modUseFor("interface").prompt, /pane beside the transcript/);
  assert.match(modUseFor("model").prompt, /haiku/);
  // the model prompt switches by a command, not by guessing which requests are simple
  assert.equal(/simple|easy|cheap/i.test(modUseFor("model").prompt), false);
});

test("the honest line is the author's, word for word", () => {
  assert.equal(
    HONEST_LINE,
    "I haven't built a mod yet — everything here comes from the official docs, with links. I use Claude Code for my company every day.",
  );
});

test("the three files of a mod", () => {
  assert.deepEqual([...MOD_FILES], [".claude-plugin/plugin.json", "hooks/hooks.json", "hooks/register.tsx"]);
});

test("backticks in a quote split into text and code", () => {
  assert.deepEqual(quoteParts("pass `next` the event"), [
    { text: "pass ", code: false },
    { text: "next", code: true },
    { text: " the event", code: false },
  ]);
  assert.deepEqual(quoteParts("plain"), [{ text: "plain", code: false }]);
  assert.deepEqual(quoteParts(""), []);
  assert.equal(plainQuote("pass `next` the event"), "pass next the event");
});

test("the sources are the official pages", () => {
  assert.deepEqual(
    MOD_SOURCES.map((s) => s.href),
    [
      "https://code.claude.com/docs/en/plugins/mods/overview",
      "https://code.claude.com/docs/en/plugins/mods/create",
      "https://code.claude.com/docs/en/plugins/mods/api",
      "https://code.claude.com/docs/en/plugins/mods/events",
      "https://code.claude.com/docs/en/cross-session-messaging",
      "https://claude.com/blog/claude-code-mods",
      "https://github.com/anthropics/claude-code-playground/tree/main/claude-code/mods",
      "https://github.com/anthropics/claude-code/releases/tag/v2.1.287",
    ],
  );
});

test("/free/91 opens this page with the reel's keyword, listed before 90", () => {
  const drop = getDropByNumber("91");
  assert.equal(drop?.slug, SLUG);
  assert.equal(drop?.keyword, "MODS");
  assert.equal(drop?.title, "Claude Code mods: 3 things they can do, and how to ask for one");
  const order = getDrops().map((d) => d.number);
  assert.ok(order.indexOf(91) < order.indexOf(90));
});

test("the page says the same things as the figure", () => {
  const drop = getDrop(SLUG);
  const text = flat(drop);
  assert.ok(flat(drop.about.intro).startsWith(HONEST_LINE));
  assert.ok(text.includes(WHAT_QUOTE));
  assert.ok(text.includes(HOW_QUOTE));
  assert.ok(text.includes(DOCS_EXAMPLE_PROMPT));
  for (const q of SAFETY_QUOTES) assert.ok(text.includes(q), q);
  for (const f of MOD_FILES) assert.ok(text.includes(f), f);
  for (const u of MOD_USES) {
    assert.ok(text.includes(plainQuote(u.quote)), `${u.id} quote`);
    assert.ok(text.includes(u.prompt), `${u.id} prompt`);
  }
  const hrefs = JSON.stringify(drop);
  for (const s of MOD_SOURCES) assert.ok(hrefs.includes(`"${s.href}"`), s.href);
});

test("the page keeps the versions, the date and the commands", () => {
  const text = flat(getDrop(SLUG));
  for (const fact of [
    "v2.1.287",
    "v2.1.286",
    "Oct 1, 2026",
    "the Claude Code CLI, the Code tab of the Claude Desktop app, and the VS Code extension",
    "/plugin-authoring",
    "There is no /mod command",
    "Turn them on",
    "claude plugin validate <mod folder>",
    "~/.claude/dev-mods/<session id>/",
    "claude --plugin-dir ~/mods/<name>",
  ])
    assert.ok(text.includes(fact), fact);
});

test("the figure sits on one chapter", () => {
  const chapters = getDrop(SLUG)?.about?.chapters ?? [];
  assert.deepEqual(chapters.filter((c) => c.mods).map((c) => c.mods), [...MODS_KINDS]);
  assert.deepEqual([...MODS_KINDS], ["map"]);
});

test("the page's facts carry no Japanese and no emoji", () => {
  const text = JSON.stringify([MOD_USES, MOD_SOURCES, getDrop(SLUG)]);
  assert.ok(!/[぀-ヿ㐀-鿿]/.test(text));
  assert.ok(!/\p{Extended_Pictographic}/u.test(text));
});

test("the page does not claim the feature is fresh, tested, or tied to a plan, and names no private path or company", () => {
  const text = JSON.stringify([getDrop(SLUG), MOD_USES]);
  assert.equal(/just dropped|just released|brand new|guaranteed|I tested|I tried|works great/i.test(text), false);
  assert.equal(/\b(Pro|Max|Team|Enterprise) plans?\b/.test(text), false);
  assert.equal(/\/Users\/|Obsidian|\btps\b|tetty/i.test(text), false);
});
