// Run: npm test  (node --test; Node strips the types from data.ts, so no test runner is installed)
// These pin the page's facts to the sources read on 2026-11-29: the READMEs of Leonxlnx/taste-skill (MIT),
// emilkowalski/skills (MIT), pbakaus/impeccable (Apache-2.0), microsoft/playwright-cli (Apache-2.0), and Figma's
// MCP server docs on developers.figma.com. They also pin the wiring in src/lib/free.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CRAFT_KINDS,
  FIGMA_TOOLS,
  IMPECCABLE_COMMANDS,
  LIVE_SAFETY,
  PARTS,
  PLAYWRIGHT_PROMPT,
  TASTE_WIDTHS,
  TOOLS,
  VIEW,
  commandLine,
  lerpBoxes,
  partFor,
  toolFor,
  wireframe,
} from "./data.ts";
import { getDrop, getDropByNumber, getDrops } from "../../../lib/free.ts";

const SLUG = "87-website-design-setup";

test("each tool links to its own source", () => {
  assert.deepEqual(
    TOOLS.map((t) => [t.id, t.href]),
    [
      ["taste", "https://github.com/Leonxlnx/taste-skill"],
      ["emil", "https://github.com/emilkowalski/skills"],
      ["impeccable", "https://github.com/pbakaus/impeccable"],
      ["figma", "https://developers.figma.com/docs/figma-mcp-server/"],
      ["playwright", "https://github.com/microsoft/playwright-cli"],
    ],
  );
});

test("the install lines are the READMEs', verbatim", () => {
  assert.deepEqual(toolFor("taste")?.install, ['npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"']);
  assert.deepEqual(toolFor("taste")?.plugin, ["/plugin marketplace add Leonxlnx/taste-skill", "/plugin install taste-skill@taste-skill"]);
  assert.deepEqual(toolFor("emil")?.install, ["npx skills@latest add emilkowalski/skills"]);
  assert.deepEqual(toolFor("impeccable")?.install, ["npx impeccable install", "/impeccable init"]);
  assert.deepEqual(toolFor("playwright")?.install, ["npm install -g @playwright/cli@latest", "playwright-cli install --skills"]);
});

test("Figma has no install line made up for it: setup is in Figma's docs", () => {
  assert.deepEqual(toolFor("figma")?.install, []);
  assert.match(toolFor("figma")?.needs ?? "", /Figma account/);
});

test("the quoted lines are the READMEs', verbatim", () => {
  assert.equal(
    toolFor("taste")?.quote,
    "Taste Skill (tasteskill 2.5.1) is an Agent Skill that makes coding agents build professional company websites at the figma.com and x.ai level instead of assembling a generic landing page.",
  );
  assert.equal(toolFor("emil")?.quote, "Skills For Designers and Engineers.");
  assert.equal(
    toolFor("impeccable")?.quote,
    "The design vocabulary for your coding agent. Steer with polish and bolder, review with critique and audit, and catch AI slop before it ships.",
  );
  assert.equal(toolFor("playwright")?.quote, "Playwright CLI with SKILLS");
});

test("licenses are the repos' own", () => {
  assert.deepEqual(
    TOOLS.map((t) => [t.id, t.license]),
    [
      ["taste", "MIT"],
      ["emil", "MIT"],
      ["impeccable", "Apache-2.0"],
      ["figma", undefined],
      ["playwright", "Apache-2.0"],
    ],
  );
});

test("four parts, in order, use all five tools exactly once", () => {
  assert.deepEqual(
    PARTS.map((p) => p.n),
    [1, 2, 3, 4],
  );
  assert.deepEqual(
    PARTS.map((p) => p.tools),
    [["taste"], ["emil", "impeccable"], ["figma"], ["playwright"]],
  );
  for (const p of PARTS) assert.ok(p.title && p.why, `part ${p.n}`);
});

test("picking a step stays on #1 to #4", () => {
  assert.equal(partFor(1).n, 1);
  assert.equal(partFor(4).n, 4);
  assert.equal(partFor(0).n, 1);
  assert.equal(partFor(9).n, 4);
  assert.equal(partFor(2.6).n, 3);
  assert.equal(partFor(Number.NaN).n, 1);
});

test("the Impeccable commands are the reel's four, with the reel's words", () => {
  assert.deepEqual(IMPECCABLE_COMMANDS, [
    { name: "layout", does: "fixes spacing and rhythm" },
    { name: "typeset", does: "fixes fonts, hierarchy, and sizing" },
    { name: "animate", does: "adds transitions and interaction feedback" },
    { name: "polish", does: "the final pass before shipping" },
  ]);
  assert.equal(commandLine("polish"), "/impeccable polish");
});

test("the safety tip keeps Impeccable's live mode in your chat", () => {
  assert.equal(LIVE_SAFETY, "IMPECCABLE_LIVE_COPY_AGENT=chat");
});

test("the Figma tools are the four the page names, from Figma's docs", () => {
  assert.deepEqual(
    FIGMA_TOOLS.map((t) => t.name),
    ["get_design_context", "get_screenshot", "get_variable_defs", "get_metadata"],
  );
});

test("Taste Skill's checker widths and Playwright's demo prompt are the READMEs'", () => {
  assert.deepEqual([...TASTE_WIDTHS], [1440, 1024, 768, 390]);
  assert.equal(
    PLAYWRIGHT_PROMPT,
    "Use playwright skills to test https://demo.playwright.dev/todomvc/. Take screenshots for all successful and failing scenarios.",
  );
});

test("the two wireframes have the same parts, inside the frame, so one can morph into the other", () => {
  const a = wireframe("without");
  const b = wireframe("with");
  assert.equal(a.length, b.length);
  assert.deepEqual(
    a.map((x) => x.role),
    b.map((x) => x.role),
  );
  for (const box of [...a, ...b]) {
    assert.ok(box.x >= 0 && box.y >= 0 && box.w > 0 && box.h > 0, box.role);
    assert.ok(box.x + box.w <= VIEW.w && box.y + box.h <= VIEW.h, box.role);
  }
});

test("'with' sits on an 8-point grid; 'without' is the generic page: three identical cards", () => {
  for (const box of wireframe("with")) for (const v of [box.x, box.y, box.w, box.h]) assert.equal(v % 8, 0, `${box.role} ${v}`);
  const cards = wireframe("without").filter((x) => x.role.startsWith("card"));
  assert.equal(cards.length, 3);
  assert.ok(cards.every((c) => c.w === cards[0].w && c.h === cards[0].h && c.y === cards[0].y));
  const withCards = wireframe("with").filter((x) => x.role.startsWith("card"));
  assert.ok(new Set(withCards.map((c) => c.w * c.h)).size > 1);
});

test("the morph starts at one wireframe and ends at the other", () => {
  const a = wireframe("without");
  const b = wireframe("with");
  assert.deepEqual(lerpBoxes(a, b, 0), a);
  assert.deepEqual(lerpBoxes(a, b, 1), b);
  assert.deepEqual(lerpBoxes(a, b, -2), a);
  assert.deepEqual(lerpBoxes(a, b, 5), b);
  const mid = lerpBoxes(a, b, 0.5)[0];
  assert.equal(mid.x, (a[0].x + b[0].x) / 2);
});

test("/free/87 opens this page with the reel's keyword, listed before 86", () => {
  const drop = getDropByNumber("87");
  assert.equal(drop?.slug, SLUG);
  assert.equal(drop?.keyword, "CRAFT");
  const nums = getDrops().map((d) => d.number);
  assert.equal(nums.indexOf(87) + 1, nums.indexOf(86));
  assert.deepEqual(
    getDrop(SLUG)?.tools.map((t) => t.href),
    TOOLS.map((t) => t.href),
  );
});

test("the chapters follow the reel: Taste Skill alone, then Emil's skills with Impeccable", () => {
  const titles = (getDrop(SLUG)?.about?.chapters ?? []).map((c) => c.title);
  assert.ok(titles.includes("#1 Give it taste: Taste Skill"));
  assert.ok(titles.includes("#2 Give it the words: Emil Kowalski's skills and Impeccable"));
});

test("the two figures sit on the first two chapters: the setup, then without / with", () => {
  const chapters = getDrop(SLUG)?.about?.chapters ?? [];
  assert.deepEqual([...CRAFT_KINDS], ["setup", "compare"]);
  assert.deepEqual(
    chapters.slice(0, 2).map((c) => c.craft),
    [...CRAFT_KINDS],
  );
  assert.ok(chapters.slice(2).every((c) => c.craft === undefined));
});

test("every install line is on the page to copy", () => {
  const drop = getDrop(SLUG);
  const commands = [...(drop?.about?.chapters ?? []).flatMap((c) => c.commands ?? []), ...(drop?.tools ?? []).flatMap((t) => t.install ?? [])];
  for (const t of TOOLS) for (const line of [...t.install, ...(t.plugin ?? [])]) assert.ok(commands.includes(line), line);
  for (const c of IMPECCABLE_COMMANDS) assert.ok(commands.includes(commandLine(c.name)), c.name);
});

test("the only first-person claim is that Shogo runs Emil's skills", () => {
  const text = JSON.stringify(getDrop(SLUG));
  assert.match(text, /I run Emil Kowalski's skills in my own Claude Code/);
  assert.equal(/I (use|run|installed?) (the )?(Taste|Impeccable|Figma|Playwright)/i.test(text), false);
});

test("the page carries the safety tip and says the figures are drawn, not copied", () => {
  const text = JSON.stringify(getDrop(SLUG));
  assert.ok(text.includes(LIVE_SAFETY));
  assert.match(text, /approvals off/);
  assert.match(text, /drawn for this page/);
});

test("the page names no private path or company and makes no time claims", () => {
  const text = JSON.stringify(getDrop(SLUG));
  assert.equal(/just released|right now|this week|brand new|guaranteed/i.test(text), false);
  assert.equal(/\/Users\/|Obsidian|\btps\b|tetty/i.test(text), false);
});
