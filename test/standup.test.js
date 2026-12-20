import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDigest, formatStandup, normalizeIssue, textToAdf } from "../src/lib/standup.js";

const NOW = new Date("2026-12-21T09:00:00Z");

function raw(key, { status = "In Progress", cat = "indeterminate", updated, assignee = "Asha", labels = [] } = {}) {
  return {
    key,
    fields: {
      summary: `Issue ${key}`,
      status: { name: status, statusCategory: { key: cat } },
      assignee: { displayName: assignee, accountId: `id-${assignee}` },
      updated,
      created: "2026-12-01T09:00:00Z",
      priority: { name: "High" },
      labels,
    },
  };
}

const fixtures = [
  raw("APP-1", { status: "Done", cat: "done", updated: "2026-12-21T08:00:00Z" }),
  raw("APP-2", { status: "Done", cat: "done", updated: "2026-12-10T08:00:00Z" }), // done long ago: excluded
  raw("APP-3", { updated: "2026-12-21T07:30:00Z", assignee: "Ravi" }),
  raw("APP-4", { status: "Blocked", updated: "2026-12-20T12:00:00Z" }),
  raw("APP-5", { status: "To Do", cat: "new", updated: "2026-12-14T09:00:00Z", assignee: "Ravi" }), // 7d stale
  raw("APP-6", { updated: "2026-12-17T09:00:00Z", labels: ["blocked"] }), // label-blocked + 4d stale
].map(normalizeIssue);

test("digest buckets issues correctly", () => {
  const d = buildDigest(fixtures, { now: NOW, hoursBack: 24, staleDays: 3 });
  assert.equal(d.counts.doneRecently, 1);
  assert.equal(d.doneRecently[0].key, "APP-1");
  assert.equal(d.counts.inProgress, 1); // APP-3 only; APP-6 is label-blocked
  assert.deepEqual(d.blocked.map((i) => i.key).sort(), ["APP-4", "APP-6"]);
  assert.equal(d.counts.stale, 2); // APP-5 (7d), APP-6 (4d)
  assert.equal(d.stale[0].key, "APP-5"); // oldest first
  assert.equal(d.stale[0].staleDays, 7);
});

test("stale threshold is respected", () => {
  const d = buildDigest(fixtures, { now: NOW, hoursBack: 24, staleDays: 8 });
  assert.equal(d.counts.stale, 0);
});

test("standup text contains keys, sections, and the nudge", () => {
  const text = formatStandup(buildDigest(fixtures, { now: NOW, hoursBack: 24, staleDays: 3 }));
  assert.match(text, /## Standup draft — 2026-12-21/);
  assert.match(text, /APP-1: Issue APP-1 \[Done\]/);
  assert.match(text, /APP-5: Issue APP-5 — Ravi, untouched for 7d/);
  assert.match(text, /1 done · 1 in progress · 2 blocked · 2 stale, from 6 issues scanned/);
  assert.doesNotMatch(text, /APP-2/);
});

test("empty board still produces a sane draft", () => {
  const text = formatStandup(buildDigest([], { now: NOW }));
  assert.match(text, /Nothing completed in this window/);
  assert.match(text, /Nothing stale/);
});

test("textToAdf produces a valid doc", () => {
  const adf = textToAdf("Line one\nLine two\n\nNew para");
  assert.equal(adf.type, "doc");
  assert.equal(adf.content.length, 2);
  assert.equal(adf.content[0].content[0].text, "Line one");
});
