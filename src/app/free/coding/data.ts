// /free/93 (five plugins for vibe coding with Claude Code or Codex): the page's facts, with no React in them so they can be tested (data.test.mjs).
// Read from each repo's README on Dec 2, 2026:
//   github.com/microsoft/playwright-cli (Apache-2.0) · github.com/supabase-community/supabase-plugin ·
//   github.com/usestrix/strix (Apache-2.0) · github.com/amaancoderx/npxskillui (MIT per its README; no LICENSE file) ·
//   github.com/upstash/context7 (MIT).
// `quote`, every install line and every command are the READMEs' own words. `job`, `needs` and `installNote` are this page's short wording of the same READMEs.
// Star counts are the ones read that day.

export type CodingId = "playwright" | "supabase" | "strix" | "skillui" | "context7";

export type CodingPlugin = {
  id: CodingId;
  name: string;
  /** the short label on the picker */
  tab: string;
  /** what it does for you, in one line (this page's) */
  job: string;
  /** what it is, in its README's words */
  quote: string;
  href: string;
  /** the address as shown on the page */
  shown: string;
  /** only where a licence was read on the day */
  license?: string;
  /** GitHub stars on the day; only where they were read */
  stars?: number;
  /** what has to be there before it works */
  needs: string;
  /** the README's install lines, in order, for a terminal; empty when the README prints none */
  install: string[];
  /** one line under the install lines */
  installNote: string;
};

/** The day every README was read. */
export const CHECKED = "Dec 2, 2026";

export const SB_MCP_URL = "https://mcp.supabase.com/mcp";
export const SB_DOCS = "https://supabase.com/docs/guides/ai-tools/plugins";
export const SB_INSTALL_QUOTE = "Install the plugin from your agent's plugin marketplace, or follow the steps for your agent in the Supabase docs";
export const SB_FIRST_USE = "The first time your agent uses the MCP server, it opens your browser so you can sign in to Supabase and authorize access.";
export const C7_SETUP_QUOTE = "Authenticates via OAuth, generates an API key, and installs the appropriate skill";

export const PLUGINS: CodingPlugin[] = [
  {
    id: "playwright",
    name: "Playwright CLI",
    tab: "Playwright",
    job: "Your agent opens a real browser and checks the page it built",
    quote: "Token-efficient. Does not force page data into LLM.",
    href: "https://github.com/microsoft/playwright-cli",
    shown: "github.com/microsoft/playwright-cli",
    license: "Apache-2.0",
    stars: 15604,
    needs: "Node.js 20 or newer.",
    install: ["npm install -g @playwright/cli@latest", "playwright-cli install --skills"],
    installNote: "Two lines, one at a time.",
  },
  {
    id: "supabase",
    name: "Supabase plugin",
    tab: "Supabase",
    job: "Your agent manages your Supabase projects, databases and Edge Functions",
    quote: "Official Supabase plugin for Claude Code, Cursor, Codex, Antigravity, and other AI coding agents",
    href: "https://github.com/supabase-community/supabase-plugin",
    shown: "github.com/supabase-community/supabase-plugin",
    needs: "A Supabase account. On first use your browser opens so you can sign in to Supabase and authorize access.",
    install: [],
    installNote: "The README prints no command. Its steps are per agent, in the Supabase docs.",
  },
  {
    id: "strix",
    name: "Strix",
    tab: "Strix",
    job: "AI agents look for security holes in your app before someone else does",
    quote: "The open-source AI pentesting tool. Autonomous AI hackers that find and fix your app's vulnerabilities.",
    href: "https://github.com/usestrix/strix",
    shown: "github.com/usestrix/strix",
    license: "Apache-2.0",
    stars: 78645,
    needs: "Docker (running) and an LLM API key from a supported provider.",
    install: [
      "curl -sSL https://strix.ai/install | bash",
      'export STRIX_LLM="vercel_ai_gateway/zai/glm-5.3"',
      'export LLM_API_KEY="your-api-key"',
      "strix --target ./app-directory",
    ],
    installNote: "The STRIX_LLM value is the README's example. Set it to the provider and model you use, and put your own key in the third line.",
  },
  {
    id: "skillui",
    name: "SkillUI",
    tab: "SkillUI",
    job: "Turns a site's design system into files your agent can read",
    quote: "Reverse-engineer any design system into a Claude-ready skill. Pure static analysis. No AI. No API keys.",
    href: "https://github.com/amaancoderx/npxskillui",
    shown: "github.com/amaancoderx/npxskillui",
    license: "MIT per its README",
    stars: 2528,
    needs: "Node.js 18+. Ultra mode also needs Playwright.",
    install: ["npm install -g skillui"],
    installNote: "The quick start is in its section below.",
  },
  {
    id: "context7",
    name: "Context7",
    tab: "Context7",
    job: "Your agent reads the current docs instead of guessing from old ones",
    quote: "Context7 pulls up-to-date, version-specific documentation and code examples straight from the source — and gives them to your coding agent.",
    href: "https://github.com/upstash/context7",
    shown: "github.com/upstash/context7",
    license: "MIT",
    stars: 65770,
    needs: "Node.js 22.13 or newer for the ctx7 CLI. A free API key from context7.com/dashboard gives higher rate limits.",
    install: ["npx ctx7 setup"],
    installNote: "The README on this line: it authenticates via OAuth, generates an API key, and installs the appropriate skill.",
  },
];

export function pluginFor(id: string): CodingPlugin | undefined {
  return PLUGINS.find((p) => p.id === id);
}

/** "15,604 stars" */
export const starLabel = (stars: number) => `${stars.toLocaleString("en-US")} stars`;

/** Playwright CLI: the README's demo, one command per step, and what the drawing shows after each. */
export const PW_DEMO: { command: string; after: string }[] = [
  { command: "playwright-cli open https://demo.playwright.dev/todomvc/ --headed", after: "A browser window opens on the demo page." },
  { command: 'playwright-cli type "Buy groceries"', after: "The text goes into the field." },
  { command: "playwright-cli press Enter", after: "Enter is pressed and the item is added." },
  { command: "playwright-cli screenshot", after: "A screenshot of the page is taken." },
];

/** Playwright CLI: two commands for reading the page, with the README's comment for each. */
export const PW_READ: { command: string; comment: string }[] = [
  { command: "playwright-cli console [min-level]", comment: "list console messages" },
  { command: "playwright-cli requests", comment: "list all network requests since loading the page" },
];

/** Supabase: what the plugin gives your agent, in the README's words. */
export const SB_GIVES = [
  "the Supabase MCP server (https://mcp.supabase.com/mcp) to manage your projects, databases, and Edge Functions",
  "the supabase skill for general Supabase product guidance",
  "the supabase-postgres-best-practices skill for Postgres performance and schema guidance",
] as const;

/** Strix: the two prerequisites, and where a run's results are saved. */
export const STRIX_NEEDS = ["Docker (running)", "An LLM API key from a supported provider"] as const;
export const STRIX_RESULTS = "strix_runs/<run-name>";

/** SkillUI: the README's quick start, the ask, the top level of what it writes, and what Ultra mode needs. */
export const UI_QUICK = ["skillui --url https://notion.so", "cd notion-design && claude"] as const;
export const UI_ASK = "Build me a landing page that matches this design system";
export const UI_OUTPUT = ["notion-design.skill", "SKILL.md", "CLAUDE.md", "DESIGN.md", "references/", "screens/", "tokens/", "fonts/"] as const;
export const UI_ULTRA = ["npm install playwright", "npx playwright install chromium"] as const;

/** Context7: the words you add to a prompt, the README's example, and the two CLI commands. */
export const C7_SUFFIX = "use context7";
export const C7_PROMPT = "How do I set up a Next.js 16 proxy?";
export const c7Prompt = (on: boolean) => (on ? `${C7_PROMPT} ${C7_SUFFIX}` : C7_PROMPT);
export const C7_COMMANDS = ["ctx7 library <name> <query>", "ctx7 docs <libraryId> <query>"] as const;

/** The figures on the page, in order (free.ts puts each on a chapter; a test keeps them equal). */
export const CODING_KINDS = ["picker", "playwright", "supabase", "strix", "skillui", "context7"] as const;
