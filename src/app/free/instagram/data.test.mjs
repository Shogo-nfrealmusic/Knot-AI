// Run: npm test  (node --test; Node strips the types from the .ts files)
// These pin the page's facts to github.com/Jakeschincariol/instagram-agent-skill (MIT, read on 2026-11-30:
// README.md, skills/ig-profile/rubric.json, skills/ig-reel/hooks.json, skills/ig-viral/SKILL.md) and to src/lib/free.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EXAMPLES, FIGURES, INSTAGRAM_KINDS, INSTALL, REPO, RUBRIC, SKILLS, HOOK_COUNT, fixFirst, multiple, profileTotal, verdict } from "./data.ts";
import { getDropByNumber, getDrops } from "../../../lib/free.ts";

test("every link goes to the author's repo", () => {
  assert.equal(REPO, "https://github.com/Jakeschincariol/instagram-agent-skill");
});

test("the thirteen skills are the README's table, in its order", () => {
  assert.equal(SKILLS.length, 13);
  assert.deepEqual(
    SKILLS.map((s) => s.command),
    ["/ig-reel", "/ig-viral", "/ig-caption", "/ig-carousel", "/ig-story", "/ig-profile", "/ig-plan", "/ig-human", "/ig-comment", "/ig-reply", "/ig-dm", "/ig-repurpose", "/ig-audit"],
  );
  assert.equal(HOOK_COUNT, 26);
});

test("the rubric is rubric.json: twelve items, 100 points", () => {
  assert.equal(RUBRIC.length, 12);
  assert.equal(profileTotal(RUBRIC.map((r) => r.id)), 100);
  assert.equal(profileTotal([]), 0);
  assert.equal(fixFirst([])[0].points, 12);
});

test("the outlier multiple is views over the account's own median, with the skill's 3x and 1.5x lines", () => {
  assert.equal(multiple(400000, 4000), 100);
  assert.equal(verdict(3.1), "signal");
  assert.equal(verdict(1.4), "normal");
  assert.equal(verdict(2), "between");
  assert.equal(EXAMPLES.length, 2);
  assert.ok(EXAMPLES.every((e) => e.views === 400000));
});

test("install routes are the README's three", () => {
  assert.deepEqual(Object.keys(INSTALL), ["paste", "clone", "plugin"]);
  assert.ok(INSTALL.paste.text.startsWith(REPO));
  assert.ok(INSTALL.paste.text.endsWith("Install this skill, then confirm /ig-reel works."));
});

test("/free/88 opens this page with the reel's keyword, listed before 87, one figure per chapter", () => {
  const nums = getDrops().map((d) => d.number);
  assert.equal(nums.indexOf(88) + 1, nums.indexOf(87));
  const d = getDropByNumber("88");
  assert.ok(d);
  assert.equal(d.keyword, "GRAM");
  assert.equal(d.tools[0].href, REPO);
  const kinds = d.about.chapters.map((c) => c.instagram);
  assert.deepEqual(kinds, INSTAGRAM_KINDS);
  for (const k of INSTAGRAM_KINDS) assert.ok(FIGURES[k].title);
});
