// /free/87 (the 4-part setup that stops Claude from building AI-looking websites): the page's facts, with no React in them
// so they can be tested (data.test.mjs). Every quote and install line is copied word for word from each source, read on
// 2026-11-29: the READMEs of Leonxlnx/taste-skill, emilkowalski/skills, pbakaus/impeccable and microsoft/playwright-cli,
// and Figma's MCP server docs. The wireframes are a schematic drawn for this page, not output from any of these tools.

export type ToolId = "taste" | "emil" | "impeccable" | "figma" | "playwright";

export type Tool = {
  id: ToolId;
  name: string;
  /** the repo's license; Figma's MCP server is a hosted product, not a repo */
  license?: string;
  /** the README's own line, verbatim (Figma has no README to quote) */
  quote?: string;
  /** what it does, in plain words */
  what: string;
  /** install lines, as the README prints them, in order (empty: set it up from the docs) */
  install: string[];
  /** a second way: the Claude Code plugin lines */
  plugin?: string[];
  /** where the install lines go */
  where: string;
  /** what you need before it works */
  needs: string;
  href: string;
};

export const TOOLS: Tool[] = [
  {
    id: "taste",
    name: "Taste Skill",
    license: "MIT",
    quote:
      "Taste Skill (tasteskill 2.5.1) is an Agent Skill that makes coding agents build professional company websites at the figma.com and x.ai level instead of assembling a generic landing page.",
    what: "A skill that steers Claude away from the generic landing page, with a checker that renders the page in headless Chrome at 1440, 1024, 768 and 390 pixels wide.",
    install: ['npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"'],
    plugin: ["/plugin marketplace add Leonxlnx/taste-skill", "/plugin install taste-skill@taste-skill"],
    where: "Run the first line in your terminal, in your project's folder. Or add it as a Claude Code plugin with the two /plugin lines.",
    needs: "Node 22 or later, and Chrome, Edge or Chromium for the checker. No API keys.",
    href: "https://github.com/Leonxlnx/taste-skill",
  },
  {
    id: "emil",
    name: "Emil Kowalski's skills",
    license: "MIT",
    quote: "Skills For Designers and Engineers.",
    what: "19 skills for design engineering. emil-design-eng is the main one; others include animate, review-animations, apple-design, break-ui and learn-taste.",
    install: ["npx skills@latest add emilkowalski/skills"],
    where: "Run it in your terminal, in your project's folder.",
    needs: "Node, to run npx.",
    href: "https://github.com/emilkowalski/skills",
  },
  {
    id: "impeccable",
    name: "Impeccable",
    license: "Apache-2.0",
    quote:
      "The design vocabulary for your coding agent. Steer with polish and bolder, review with critique and audit, and catch AI slop before it ships.",
    what: "Gives Claude words for design moves, like layout, typeset, animate and polish, and checks the page for AI slop.",
    install: ["npx impeccable install", "/impeccable init"],
    where: "Run the first line in your terminal, in your project's folder. Then run /impeccable init once in Claude Code.",
    needs: "Node, to run npx.",
    href: "https://github.com/pbakaus/impeccable",
  },
  {
    id: "figma",
    name: "Figma MCP",
    what: "Lets Claude read a real design from Figma: the layout and code for a selection, a screenshot of it, and the variables and styles it uses.",
    install: [],
    where: "Follow Figma's MCP server docs to connect it to Claude Code. The remote server is the one Figma recommends.",
    needs: "A Figma account, and a design to work from.",
    href: "https://developers.figma.com/docs/figma-mcp-server/",
  },
  {
    id: "playwright",
    name: "Playwright CLI",
    license: "Apache-2.0",
    quote: "Playwright CLI with SKILLS",
    what: "Lets Claude open the page in a real browser, click through it and take screenshots, so it checks what it built.",
    install: ["npm install -g @playwright/cli@latest", "playwright-cli install --skills"],
    where: "Run both lines in your terminal. The second one adds its skills for Claude Code.",
    needs: "Node, to run npm. No API keys.",
    href: "https://github.com/microsoft/playwright-cli",
  },
];

export function toolFor(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id);
}

export type Part = { n: 1 | 2 | 3 | 4; title: string; short: string; why: string; tools: ToolId[] };

/** The four parts of the setup, exactly as the reel groups them. Part 2 is two tools used together. */
export const PARTS: Part[] = [
  {
    n: 1,
    title: "Give it taste",
    short: "Taste",
    why: "Left alone, Claude builds the average of every landing page it has seen. Taste Skill tells it what a professional company site looks like instead.",
    tools: ["taste"],
  },
  {
    n: 2,
    title: "Give it the words",
    short: "Vocabulary",
    why: "“Make it look better” is not an instruction. Emil Kowalski's skills teach the craft of design engineering, and Impeccable names the moves: one command for spacing, one for type, one for motion, one final pass.",
    tools: ["emil", "impeccable"],
  },
  {
    n: 3,
    title: "Give it a real design",
    short: "Design",
    why: "Instead of guessing, Claude reads the actual frame from Figma: its layout, a screenshot, and the colors, spacing and type it uses.",
    tools: ["figma"],
  },
  {
    n: 4,
    title: "Make it look at the result",
    short: "Check",
    why: "Claude cannot see the page it wrote. A browser it can drive lets it open the page, take screenshots and fix what is off.",
    tools: ["playwright"],
  },
];

/** The step for `n`, kept on #1 to #4. */
export function partFor(n: number): Part {
  if (!Number.isFinite(n)) return PARTS[0];
  const i = Math.min(PARTS.length, Math.max(1, Math.round(n)));
  return PARTS[i - 1];
}

/** The four Impeccable commands used in the reel, with the reel's words. */
export const IMPECCABLE_COMMANDS = [
  { name: "layout", does: "fixes spacing and rhythm" },
  { name: "typeset", does: "fixes fonts, hierarchy, and sizing" },
  { name: "animate", does: "adds transitions and interaction feedback" },
  { name: "polish", does: "the final pass before shipping" },
];

export const commandLine = (name: string) => `/impeccable ${name}`;

/** Impeccable's README: live mode can run a CLI agent with approvals off when no chat session is polling; this keeps it in your chat. */
export const LIVE_SAFETY = "IMPECCABLE_LIVE_COPY_AGENT=chat";

/** Figma's MCP server docs, tools and prompts page (read tools). */
export const FIGMA_TOOLS_DOC = "https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/";
export const FIGMA_TOOLS = [
  { name: "get_design_context", does: "the design context and code for a layer or selection" },
  { name: "get_screenshot", does: "a screenshot of your selection" },
  { name: "get_variable_defs", does: "the variables and styles your selection uses: colors, spacing, typography" },
  { name: "get_metadata", does: "a light outline of your selection: layer IDs, names, types, positions and sizes" },
];

/** Taste Skill's checker renders the page at these widths. */
export const TASTE_WIDTHS = [1440, 1024, 768, 390] as const;

/** The demo prompt in Playwright CLI's README, verbatim. */
export const PLAYWRIGHT_PROMPT =
  "Use playwright skills to test https://demo.playwright.dev/todomvc/. Take screenshots for all successful and failing scenarios.";

/** The figure kinds, in chapter order (src/lib/free.ts puts them on the first two chapters). */
export type CraftKind = "setup" | "compare";
export const CRAFT_KINDS: readonly CraftKind[] = ["setup", "compare"];

/* ───────────── the without / with schematic ───────────── */

export const VIEW = { w: 320, h: 220 } as const;

export type Role = "nav" | "title" | "sub" | "cta" | "visual" | "band" | "card1" | "card2" | "card3";
export type Box = { role: Role; x: number; y: number; w: number; h: number; r: number };

const box = (role: Role, x: number, y: number, w: number, h: number, r = 2): Box => ({ role, x, y, w, h, r });

/** Without: the generic page, everything centered, a soft blob, a big image, three identical cards. */
const WITHOUT: Box[] = [
  box("nav", 10, 10, 300, 10, 5),
  box("title", 70, 40, 180, 14),
  box("sub", 95, 60, 130, 6, 3),
  box("cta", 135, 74, 50, 12, 6),
  box("visual", 105, 28, 110, 66, 33),
  box("band", 60, 100, 200, 40, 4),
  box("card1", 14, 152, 92, 52, 6),
  box("card2", 114, 152, 92, 52, 6),
  box("card3", 214, 152, 92, 52, 6),
];

/** With: an 8-point grid, a left-aligned type scale, one real visual, cards sized by what they hold. */
const WITH: Box[] = [
  box("nav", 16, 16, 288, 8, 0),
  box("title", 16, 40, 176, 24, 0),
  box("sub", 16, 72, 136, 8, 0),
  box("cta", 16, 88, 56, 16, 0),
  box("visual", 208, 40, 96, 72, 0),
  box("band", 16, 120, 288, 8, 0),
  box("card1", 16, 144, 136, 64, 0),
  box("card2", 160, 144, 144, 24, 0),
  box("card3", 160, 176, 144, 32, 0),
];

export function wireframe(mode: "without" | "with"): Box[] {
  return (mode === "with" ? WITH : WITHOUT).map((b) => ({ ...b }));
}

/** Each box part of the way from `a` to `b` (t is kept in 0..1); the roles stay in order. */
export function lerpBoxes(a: Box[], b: Box[], t: number): Box[] {
  const k = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  const mix = (p: number, q: number) => (k === 0 ? p : k === 1 ? q : p + (q - p) * k);
  return a.map((from, i) => {
    const to = b[i] ?? from;
    return { role: from.role, x: mix(from.x, to.x), y: mix(from.y, to.y), w: mix(from.w, to.w), h: mix(from.h, to.h), r: mix(from.r, to.r) };
  });
}

/** What the schematic points at in each mode. Generic design advice drawn for this page, not any tool's output. */
export const MODE_NOTES = {
  without: [
    "Everything centered, every block the same weight",
    "A soft blob behind the headline",
    "Three identical cards in a row",
    "Spacing picked by eye, so nothing lines up",
  ],
  with: [
    "A type scale: one big headline, then smaller steps",
    "Left-aligned on an 8-point grid",
    "Cards sized by what they hold",
    "One accent, used once",
  ],
} as const;
