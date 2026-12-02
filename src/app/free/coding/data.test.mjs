// Run: npm test  (node --test; Node strips the types from the .ts files, so no test runner is installed)
// These pin the page's facts to the five READMEs (read on Dec 2, 2026): the order, the links, every install line word for word,
// what each one needs before it works, and the wiring in src/lib/free.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  C7_COMMANDS,
  C7_PROMPT,
  C7_SETUP_QUOTE,
  C7_SUFFIX,
  CHECKED,
  CODING_KINDS,
  PLUGINS,
  PW_DEMO,
  PW_READ,
  SB_DOCS,
  SB_FIRST_USE,
  SB_GIVES,
  SB_INSTALL_QUOTE,
  SB_MCP_URL,
  STRIX_NEEDS,
  STRIX_RESULTS,
  UI_ASK,
  UI_OUTPUT,
  UI_QUICK,
  UI_ULTRA,
  c7Prompt,
  pluginFor,
  starLabel,
} from "./data.ts";
import { getDrop, getDropByNumber, getDrops } from "../../../lib/free.ts";

const SLUG = "93-vibe-plugins";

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

test("the five, in the reel's order, each linking to its own repo", () => {
  assert.deepEqual(
    PLUGINS.map((p) => [p.id, p.name, p.href]),
    [
      ["playwright", "Playwright CLI", "https://github.com/microsoft/playwright-cli"],
      ["supabase", "Supabase plugin", "https://github.com/supabase-community/supabase-plugin"],
      ["strix", "Strix", "https://github.com/usestrix/strix"],
      ["skillui", "SkillUI", "https://github.com/amaancoderx/npxskillui"],
      ["context7", "Context7", "https://github.com/upstash/context7"],
    ],
  );
  for (const p of PLUGINS) assert.equal(`https://${p.shown}`, p.href, p.id);
  assert.equal(pluginFor("strix")?.id, "strix");
  assert.equal(pluginFor("nope"), undefined);
});

test("every install line is the README's, word for word", () => {
  assert.deepEqual(
    PLUGINS.map((p) => [p.id, p.install]),
    [
      ["playwright", ["npm install -g @playwright/cli@latest", "playwright-cli install --skills"]],
      ["supabase", []],
      [
        "strix",
        [
          "curl -sSL https://strix.ai/install | bash",
          'export STRIX_LLM="vercel_ai_gateway/zai/glm-5.3"',
          'export LLM_API_KEY="your-api-key"',
          "strix --target ./app-directory",
        ],
      ],
      ["skillui", ["npm install -g skillui"]],
      ["context7", ["npx ctx7 setup"]],
    ],
  );
  // Supabase's README prints no command: the page quotes its sentence and links the docs it names.
  assert.equal(SB_INSTALL_QUOTE, "Install the plugin from your agent's plugin marketplace, or follow the steps for your agent in the Supabase docs");
  assert.equal(SB_DOCS, "https://supabase.com/docs/guides/ai-tools/plugins");
});

test("what each README says it is", () => {
  assert.deepEqual(
    PLUGINS.map((p) => p.quote),
    [
      "Token-efficient. Does not force page data into LLM.",
      "Official Supabase plugin for Claude Code, Cursor, Codex, Antigravity, and other AI coding agents",
      "The open-source AI pentesting tool. Autonomous AI hackers that find and fix your app's vulnerabilities.",
      "Reverse-engineer any design system into a Claude-ready skill. Pure static analysis. No AI. No API keys.",
      "Context7 pulls up-to-date, version-specific documentation and code examples straight from the source — and gives them to your coding agent.",
    ],
  );
});

test("what each one needs before it works", () => {
  assert.match(pluginFor("playwright").needs, /Node\.js 20 or newer/);
  assert.match(pluginFor("supabase").needs, /sign in to Supabase/);
  assert.match(pluginFor("strix").needs, /Docker \(running\)/);
  assert.match(pluginFor("strix").needs, /LLM API key/);
  assert.match(pluginFor("skillui").needs, /Node\.js 18\+/);
  assert.match(pluginFor("context7").needs, /Node\.js 22\.13 or newer/);
  assert.deepEqual([...STRIX_NEEDS], ["Docker (running)", "An LLM API key from a supported provider"]);
});

test("licences and stars are the ones read on the day; nothing is stated where nothing was read", () => {
  assert.equal(CHECKED, "Dec 2, 2026");
  assert.deepEqual(
    PLUGINS.map((p) => [p.id, p.license, p.stars]),
    [
      ["playwright", "Apache-2.0", 15604],
      ["supabase", undefined, undefined],
      ["strix", "Apache-2.0", 78645],
      ["skillui", "MIT per its README", 2528],
      ["context7", "MIT", 65770],
    ],
  );
  assert.equal(starLabel(15604), "15,604 stars");
  assert.equal(starLabel(78645), "78,645 stars");
});

test("Playwright CLI: the demo and the two reading commands are the README's", () => {
  assert.deepEqual(
    PW_DEMO.map((s) => s.command),
    ["playwright-cli open https://demo.playwright.dev/todomvc/ --headed", 'playwright-cli type "Buy groceries"', "playwright-cli press Enter", "playwright-cli screenshot"],
  );
  assert.deepEqual(PW_READ, [
    { command: "playwright-cli console [min-level]", comment: "list console messages" },
    { command: "playwright-cli requests", comment: "list all network requests since loading the page" },
  ]);
});

test("Supabase: the MCP address, the three things it gives and the first-use line", () => {
  assert.equal(SB_MCP_URL, "https://mcp.supabase.com/mcp");
  assert.deepEqual([...SB_GIVES], [
    "the Supabase MCP server (https://mcp.supabase.com/mcp) to manage your projects, databases, and Edge Functions",
    "the supabase skill for general Supabase product guidance",
    "the supabase-postgres-best-practices skill for Postgres performance and schema guidance",
  ]);
  assert.equal(SB_FIRST_USE, "The first time your agent uses the MCP server, it opens your browser so you can sign in to Supabase and authorize access.");
});

test("Strix: where the results go", () => {
  assert.equal(STRIX_RESULTS, "strix_runs/<run-name>");
});

test("SkillUI: the quick start, the ask, the output and Ultra mode", () => {
  assert.deepEqual([...UI_QUICK], ["skillui --url https://notion.so", "cd notion-design && claude"]);
  assert.equal(UI_ASK, "Build me a landing page that matches this design system");
  assert.deepEqual([...UI_OUTPUT], ["notion-design.skill", "SKILL.md", "CLAUDE.md", "DESIGN.md", "references/", "screens/", "tokens/", "fonts/"]);
  assert.deepEqual([...UI_ULTRA], ["npm install playwright", "npx playwright install chromium"]);
});

test("Context7: the words to add, the example and the two commands", () => {
  assert.equal(C7_SUFFIX, "use context7");
  assert.equal(C7_PROMPT, "How do I set up a Next.js 16 proxy?");
  assert.equal(c7Prompt(true), "How do I set up a Next.js 16 proxy? use context7");
  assert.equal(c7Prompt(false), "How do I set up a Next.js 16 proxy?");
  assert.equal(C7_SETUP_QUOTE, "Authenticates via OAuth, generates an API key, and installs the appropriate skill");
  assert.deepEqual([...C7_COMMANDS], ["ctx7 library <name> <query>", "ctx7 docs <libraryId> <query>"]);
});

test("/free/93 opens this page with the reel's keyword, listed before 91", () => {
  const drop = getDropByNumber("93");
  assert.equal(drop?.slug, SLUG);
  assert.equal(drop?.keyword, "CODING");
  assert.equal(drop?.title, "5 plugins for vibe coding with Claude Code or Codex");
  assert.equal(drop?.date, "2026-12-02");
  const order = getDrops().map((d) => d.number);
  assert.ok(order.indexOf(93) < order.indexOf(91));
  assert.deepEqual(
    drop?.tools.map((t) => [t.name, t.href]),
    PLUGINS.map((p) => [p.name, p.href]),
  );
});

test("the figures sit on their chapters, in order", () => {
  const chapters = getDrop(SLUG)?.about?.chapters ?? [];
  assert.deepEqual(chapters.filter((c) => c.coding).map((c) => c.coding), [...CODING_KINDS]);
  assert.deepEqual([...CODING_KINDS], ["picker", "playwright", "supabase", "strix", "skillui", "context7"]);
});

test("the page says the same things as the figures", () => {
  const drop = getDrop(SLUG);
  const text = flat(drop);
  for (const p of PLUGINS) {
    assert.ok(text.includes(p.quote), `${p.id} quote`);
    for (const line of p.install) assert.ok(text.includes(line), `${p.id}: ${line}`);
    if (p.stars) assert.ok(text.includes(starLabel(p.stars)), `${p.id} stars`);
  }
  for (const s of PW_DEMO) assert.ok(text.includes(s.command), s.command);
  for (const s of PW_READ) assert.ok(text.includes(s.command), s.command);
  for (const line of [...UI_QUICK, ...UI_ULTRA, ...C7_COMMANDS, UI_ASK, SB_INSTALL_QUOTE, SB_FIRST_USE, STRIX_RESULTS, C7_SETUP_QUOTE, c7Prompt(true)])
    assert.ok(text.includes(line), line);
  for (const fact of ["Node.js 20 or newer", "Docker (running)", "Node.js 18+", "Node.js 22.13 or newer", "context7.com/dashboard", "Playwright CLI with SKILLS", CHECKED])
    assert.ok(text.includes(fact), fact);
  const hrefs = JSON.stringify(drop);
  for (const p of PLUGINS) assert.ok(hrefs.includes(`"${p.href}"`), p.href);
  assert.ok(hrefs.includes(`"${SB_DOCS}"`));
});

test("the page keeps the cautions", () => {
  const text = flat(getDrop(SLUG));
  assert.match(text, /can change real data/);
  assert.match(text, /test project/);
  assert.match(text, /you pay for your own LLM usage/);
  assert.match(text, /apps you own or are allowed to test/);
  assert.match(text, /brand and trademark question/);
  assert.match(text, /no LICENSE file/);
});

test("the page's facts carry no Japanese and no emoji", () => {
  const text = JSON.stringify([PLUGINS, PW_DEMO, PW_READ, getDrop(SLUG)]);
  assert.ok(!/[぀-ヿ㐀-鿿]/.test(text));
  assert.ok(!/\p{Extended_Pictographic}/u.test(text));
});

test("the page does not say the author installed the five, makes no time words and names no private path or company", () => {
  const text = JSON.stringify([getDrop(SLUG), PLUGINS]);
  assert.equal(/I installed|I tested|I tried|works great|just released|just dropped|brand new|guaranteed/i.test(text), false);
  assert.equal(/\/Users\/|Obsidian|\btps\b|tetty/i.test(text), false);
});
