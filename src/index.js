import Resolver from "@forge/resolver";
import { storage } from "@forge/api";
import { fetchIssues, addComment } from "./lib/jira.js";
import { buildDigest, formatStandup, textToAdf } from "./lib/standup.js";

const SNAPSHOT_KEY = "standup-ghost:daily-snapshot";

function clampInt(value, fallback, min, max) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

async function computeDigest({ projectKey, hoursBack, staleDays }) {
  const issues = await fetchIssues({ projectKey, hoursBack, staleDays });
  return buildDigest(issues, { hoursBack, staleDays });
}

// Rovo action + MCP tool: standup digest.
export async function getStandupDigest(payload) {
  const hoursBack = clampInt(payload?.hoursBack, 24, 1, 24 * 14);
  const digest = await computeDigest({ projectKey: payload?.projectKey, hoursBack, staleDays: 3 });
  return {
    standupDraft: formatStandup(digest),
    counts: digest.counts,
    generatedAt: digest.generatedAt,
    doneRecently: digest.doneRecently,
    inProgress: digest.inProgress,
    blocked: digest.blocked,
    stale: digest.stale,
  };
}

// Rovo action + MCP tool: stale tickets needing a nudge.
export async function findStaleTickets(payload) {
  const staleDays = clampInt(payload?.staleDays, 3, 1, 90);
  const digest = await computeDigest({ projectKey: payload?.projectKey, hoursBack: 24, staleDays });
  return {
    staleThresholdDays: staleDays,
    staleCount: digest.stale.length,
    stale: digest.stale.map((s) => ({
      key: s.key,
      summary: s.summary,
      assignee: s.assignee,
      status: s.status,
      daysSinceUpdate: s.staleDays,
      lastUpdated: s.updated,
    })),
    oldest: digest.stale[0]
      ? { key: digest.stale[0].key, assignee: digest.stale[0].assignee, daysSinceUpdate: digest.stale[0].staleDays }
      : null,
  };
}

// Rovo action: post the draft as a Jira comment (agent confirms target first).
export async function postStandupDraft(payload) {
  const issueKey = String(payload?.issueKey || "").trim();
  const body = String(payload?.body || "").trim();
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(issueKey)) {
    return { posted: false, error: `Invalid issue key: ${issueKey || "(empty)"}` };
  }
  if (!body) return { posted: false, error: "Comment body is empty." };
  const comment = await addComment(issueKey, textToAdf(body));
  return { posted: true, issueKey, commentId: comment.id };
}

// Scheduled trigger: the ghost works overnight so the morning page is ready.
export async function dailySnapshot() {
  const digest = await computeDigest({ hoursBack: 24, staleDays: 3 });
  await storage.set(SNAPSHOT_KEY, {
    savedAt: new Date().toISOString(),
    standupDraft: formatStandup(digest),
    counts: digest.counts,
    stale: digest.stale,
  });
  return { saved: true, counts: digest.counts };
}

// Global page resolver.
const resolver = new Resolver();
resolver.define("getDigest", async (req) => {
  const hoursBack = clampInt(req.payload?.hoursBack, 24, 1, 24 * 14);
  const staleDays = clampInt(req.payload?.staleDays, 3, 1, 90);
  const digest = await computeDigest({ projectKey: req.payload?.projectKey, hoursBack, staleDays });
  const snapshot = await storage.get(SNAPSHOT_KEY);
  return {
    standupDraft: formatStandup(digest),
    counts: digest.counts,
    generatedAt: digest.generatedAt,
    stale: digest.stale,
    byAssignee: digest.byAssignee,
    snapshotSavedAt: snapshot?.savedAt || null,
  };
});

export const handler = resolver.getDefinitions();
