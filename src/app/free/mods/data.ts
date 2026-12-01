// /free/91 (Claude Code mods): the page's facts, with no React in them so they can be tested (data.test.mjs).
// Every `quote` is the official docs' wording, read on Dec 1, 2026; backticks mark the code inside a quote.
// The `note` lines are this page's own, written from the same docs. The prompts are starting points nobody has run yet, and the page says so.

export type ModUseId = "sessions" | "interface" | "model";

/** The parts of the figure: five inside the Claude Code window, two outside it. */
export const MOD_REGIONS = ["transcript", "pane", "band", "prompt", "status", "peer", "route"] as const;
export type ModRegion = (typeof MOD_REGIONS)[number];

export type ModUse = {
  id: ModUseId;
  /** the short label on the picker */
  tab: string;
  title: string;
  /** the docs' line, word for word */
  quote: string;
  source: { label: string; href: string };
  /** what the line does not say */
  note: string;
  /** a prompt to paste into Claude Code; not run by the author */
  prompt: string;
  /** the parts of the figure this use lights up */
  touches: ModRegion[];
};

export const MODS_OVERVIEW = "https://code.claude.com/docs/en/plugins/mods/overview";
export const MODS_CREATE = "https://code.claude.com/docs/en/plugins/mods/create";
export const MODS_API = "https://code.claude.com/docs/en/plugins/mods/api";
export const MODS_EVENTS = "https://code.claude.com/docs/en/plugins/mods/events";
export const MODS_MESSAGING = "https://code.claude.com/docs/en/cross-session-messaging";
export const MODS_BLOG = "https://claude.com/blog/claude-code-mods";
export const MODS_SAMPLES = "https://github.com/anthropics/claude-code-playground/tree/main/claude-code/mods";
export const MODS_RELEASE = "https://github.com/anthropics/claude-code/releases/tag/v2.1.287";

export const HONEST_LINE =
  "I haven't built a mod yet — everything here comes from the official docs, with links. I use Claude Code for my company every day.";

export const WHAT_QUOTE = "A mod is a plugin that changes how Claude Code looks and behaves.";
export const HOW_QUOTE = "Describe the mod you want in an interactive Claude Code session, and Claude writes it.";
export const DOCS_EXAMPLE_PROMPT = "make a mod that shows the current git branch above the prompt";
export const SAFETY_QUOTES = ["Mods aren't sandboxed.", "Install mods only from authors and marketplaces you trust."] as const;
export const MOD_FILES = [".claude-plugin/plugin.json", "hooks/hooks.json", "hooks/register.tsx"] as const;

export const PROMPT_LABEL = "Starting prompt · not tested by me";

export const MOD_USES: ModUse[] = [
  {
    id: "sessions",
    tab: "Sessions",
    title: "Sessions that message each other",
    quote: "A mod can send a plain-text message to another of your sessions, to one of this session's subagents, or to a teammate in its agent team.",
    source: { label: "Use the mods API", href: MODS_API },
    note: "Cross-session messaging is built into Claude Code since v2.1.224 and works without a mod. A mod adds a programmable way to send a message and to observe one. Plain text only.",
    prompt: "make a mod that adds a /ping command: it sends a plain-text message to another of my sessions and asks for a one-line status",
    touches: ["transcript", "peer"],
  },
  {
    id: "interface",
    tab: "Interface",
    title: "Change the interface",
    quote: "Draw an interface you can use: a pane beside the transcript or a band above the prompt, with tabs, buttons, and text fields.",
    source: { label: "Mods overview", href: MODS_OVERVIEW },
    note: 'The docs say "pane", not "dashboard". Three official samples to look at before you ask for your own: token-weather, blast-radius and replay-theater.',
    prompt: "make a mod that opens a pane beside the transcript with the current git branch and the last three commits, and a button to refresh it",
    touches: ["pane", "band"],
  },
  {
    id: "model",
    tab: "Model",
    title: "Send a request to a different model",
    quote: "To send a request to a different model, pass `next` the event with `model` changed, as in `yield* next({ ...e, model: 'haiku' })`.",
    source: { label: "React to events", href: MODS_EVENTS },
    note: 'There is no official example of a mod that detects "simple" requests. If a mod calls a model to classify a request, that call is billed too. If the alias haiku fails with a model error, update to Claude Code v2.1.309 or later, or use a full model id.',
    prompt: "make a mod that adds a /quick command: while it is on, send each request to haiku, and when I run /quick again go back to the model I picked",
    touches: ["route"],
  },
];

export function modUseFor(id: string): ModUse | undefined {
  return MOD_USES.find((use) => use.id === id);
}

const REGION_LABELS: Record<ModRegion, string> = {
  transcript: "transcript",
  pane: "pane",
  band: "band above the prompt",
  prompt: "prompt",
  status: "status line",
  peer: "another of your sessions",
  route: "the request to a model",
};

export const regionLabel = (region: ModRegion) => REGION_LABELS[region];

/** A quote split on its backticks: the odd pieces are code. */
export function quoteParts(quote: string): { text: string; code: boolean }[] {
  return quote
    .split("`")
    .map((text, i) => ({ text, code: i % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}

/** The quote as plain words, without the backticks. */
export const plainQuote = (quote: string) => quote.split("`").join("");

/** Official pages first, then the launch post, the samples and the release. */
export const MOD_SOURCES: { text: string; href: string }[] = [
  { text: "Mods overview", href: MODS_OVERVIEW },
  { text: "Create a mod", href: MODS_CREATE },
  { text: "Use the mods API", href: MODS_API },
  { text: "React to events", href: MODS_EVENTS },
  { text: "Cross-session messaging", href: MODS_MESSAGING },
  { text: "Launch post (Oct 1, 2026)", href: MODS_BLOG },
  { text: "Official sample mods", href: MODS_SAMPLES },
  { text: "Release v2.1.287", href: MODS_RELEASE },
];

/** The figures on the page, in order (free.ts puts each on a chapter; a test keeps them equal). */
export const MODS_KINDS = ["map"] as const;
