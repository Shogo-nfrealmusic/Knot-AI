// /free/88 (The Instagram agent skill): the facts the figures draw, copied from github.com/Jakeschincariol/instagram-agent-skill
// (MIT): README.md, templates/voice.md, skills/ig-profile/rubric.json, skills/ig-reel/hooks.json and skills/ig-viral/SKILL.md,
// read on 2026-11-30. data.test.mjs pins them, and keeps REPO equal to the address in src/lib/free.ts.

export type InstagramDemoKind = "thirteen" | "install" | "outlier" | "profile" | "fineprint";
export const INSTAGRAM_KINDS: InstagramDemoKind[] = ["thirteen", "install", "outlier", "profile", "fineprint"];

export const REPO = "https://github.com/Jakeschincariol/instagram-agent-skill";
export const TAGLINE = "Thirteen Claude skills that run an Instagram account. Free, MIT, no signup, no API key, nothing to connect.";

/** the README's table, in its order, with its words */
export const SKILLS: { command: string; does: string }[] = [
  { command: "/ig-reel", does: "One idea into a Reel. Three hooks from 26 formulas, scored, then the script, the on-screen text and a timed beat sheet." },
  { command: "/ig-viral", does: "Goes and finds what is working in your niche, ranks it by multiple over each account's own median, names the formula, writes the swipe file." },
  { command: "/ig-caption", does: "The caption, linted. Shows you the 125 characters the feed actually shows before the tap." },
  { command: "/ig-carousel", does: "Swipe posts. The cover that earns the swipe, slide copy, and the 1080x1350 files." },
  { command: "/ig-story", does: "The daily story sequence, which sticker does which job, and the DM funnel that starts with them moving first." },
  { command: "/ig-profile", does: "Scores your profile against a 12-part rubric out of 100, then rewrites in fix-first order." },
  { command: "/ig-plan", does: "The week. What to post, which format, when, and the 10 accounts to engage with." },
  { command: "/ig-human", does: "The humanizer. Two scripts that actually run." },
  { command: "/ig-comment", does: "Comments on other people's posts. Nine types, picked by what the post actually is. Never \"🔥🔥🔥\"." },
  { command: "/ig-reply", does: "The thread under your own post. Sorts into keyword / lead / substance / question / support / noise, then writes in that order." },
  { command: "/ig-dm", does: "The keyword delivery, the first message, the collab pitch, and the two follow-ups. Two." },
  { command: "/ig-repurpose", does: "One video, podcast or newsletter into a week of reels and carousels that each stand alone." },
  { command: "/ig-audit", does: "Post-mortem on what you already posted. Ranks by outlier multiple and sends per reach, not views." },
];

export const HOOK_COUNT = 26;

export type InstallRoute = "paste" | "clone" | "plugin";
export const INSTALL: Record<InstallRoute, { label: string; where: string; text: string }> = {
  paste: { label: "Paste into Claude", where: "Claude", text: `${REPO}\n\nInstall this skill, then confirm /ig-reel works.` },
  clone: { label: "Clone", where: "Terminal (Claude Code)", text: "git clone https://github.com/Jakeschincariol/instagram-agent-skill.git\ncp -r instagram-agent-skill/skills/ig-* ~/.claude/skills/" },
  plugin: { label: "Plugin", where: "Claude Code", text: "/plugin marketplace add Jakeschincariol/instagram-agent-skill\n/plugin install instagram-agent" },
};
export const VOICE =
  "Then spend ten minutes on templates/voice.md. Copy it to ~/.claude/instagram/voice.md and fill it in, or send Claude three of your own reels and say \"write my voice.md from these\". Every skill reads that file.";

/** skills/ig-profile/rubric.json: twelve items, total 100 */
export const RUBRIC: { id: string; points: number; label: string }[] = [
  { id: "name_field", points: 12, label: "Name field says what you do in searchable words" },
  { id: "bio_first_line", points: 12, label: "Bio line one: who it is for and what changes" },
  { id: "bio_body", points: 8, label: "One proof or one offer, in sentences" },
  { id: "pinned_three", points: 10, label: "Three pinned posts, three different jobs" },
  { id: "link", points: 8, label: "One link that matches the bio's promise" },
  { id: "highlights", points: 8, label: "Highlights" },
  { id: "grid_legibility", points: 8, label: "Grid legibility" },
  { id: "photo", points: 6, label: "Photo" },
  { id: "handle", points: 6, label: "Handle" },
  { id: "category_contact", points: 6, label: "Category and contact" },
  { id: "recent_activity", points: 10, label: "Recent activity" },
  { id: "story_presence", points: 6, label: "Story presence" },
];
export const profileTotal = (ticked: string[]) => RUBRIC.filter((r) => ticked.includes(r.id)).reduce((s, r) => s + r.points, 0);
/** the biggest points you are missing, first */
export const fixFirst = (ticked: string[]) => RUBRIC.filter((r) => !ticked.includes(r.id)).sort((a, b) => b.points - a.points);

/** the outlier multiple of /ig-viral and swipe.py: views ÷ that account's own median */
export const multiple = (views: number, median: number) => (median > 0 ? views / median : 0);
export const VIRAL_RULE = "Anything above 3x is a signal. Anything below 1.5x is that account's normal day and it teaches you nothing, no matter how big the number looks.";
export const verdict = (m: number): "signal" | "normal" | "between" => (m > 3 ? "signal" : m < 1.5 ? "normal" : "between");
/** the README's own example: two accounts at 400,000 views */
export const EXAMPLES: { account: string; views: number; median: number }[] = [
  { account: "2,000,000 followers", views: 400000, median: 380000 },
  { account: "4,000 followers", views: 400000, median: 3500 },
];

export const FINE_PRINT = [
  "These skills do not post to Instagram.",
  "/ig-viral reads, it does not scrape.",
  "The five detection checks are local heuristics, not detector APIs.",
  "Nothing here fabricates.",
];
export const GATE = "Nothing gets posted until you say yes. These skills write. You post.";

export const FIGURES: Record<InstagramDemoKind, { title: string; sub: string; caption: string }> = {
  thirteen: { title: "Thirteen skills", sub: "README · the table", caption: "Tap a skill for the README's line on it." },
  install: { title: "Install, then voice.md", sub: "README · Install", caption: "Pick a route and copy it. The README's next step is the voice file." },
  outlier: { title: "The outlier multiple", sub: "skills/ig-viral · swipe.py", caption: "Views divided by that account's own median. Change the numbers; the rule is the skill's." },
  profile: { title: "The 100-point profile", sub: "skills/ig-profile/rubric.json", caption: "Tick what your profile already gets full marks on." },
  fineprint: { title: "It writes. You post.", sub: "README · The fine print", caption: "Say yes and see where the work stops." },
};
