// Pure standup logic for Standup Ghost. No Forge imports here so the same
// code runs in unit tests, Rovo actions, MCP tools, and the global page.

const DAY_MS = 24 * 60 * 60 * 1000;

export function normalizeIssue(raw) {
  const f = raw.fields || {};
  return {
    key: raw.key,
    summary: f.summary || "(no summary)",
    status: f.status?.name || "Unknown",
    statusCategory: f.status?.statusCategory?.key || "undefined",
    assignee: f.assignee?.displayName || "Unassigned",
    assigneeId: f.assignee?.accountId || null,
    updated: f.updated || null,
    created: f.created || null,
    priority: f.priority?.name || null,
    dueDate: f.duedate || null,
    labels: Array.isArray(f.labels) ? f.labels : [],
  };
}

export function isBlocked(issue) {
  const status = (issue.status || "").toLowerCase();
  return (
    status.includes("block") ||
    status.includes("impediment") ||
    issue.labels.some((l) => l.toLowerCase() === "blocked")
  );
}

export function daysSince(iso, now) {
  if (!iso) return Infinity;
  return Math.floor((now - new Date(iso).getTime()) / DAY_MS);
}

// Build the digest from a flat issue list. `now` is a Date for testability.
export function buildDigest(issues, { now = new Date(), hoursBack = 24, staleDays = 3 } = {}) {
  const nowMs = now.getTime();
  const windowStart = nowMs - hoursBack * 60 * 60 * 1000;

  const doneRecently = [];
  const inProgress = [];
  const blocked = [];
  const stale = [];

  for (const issue of issues) {
    const updatedMs = issue.updated ? new Date(issue.updated).getTime() : 0;
    const age = daysSince(issue.updated, nowMs);
    if (issue.statusCategory === "done") {
      if (updatedMs >= windowStart) doneRecently.push(issue);
      continue;
    }
    if (isBlocked(issue)) blocked.push(issue);
    else if (issue.statusCategory === "indeterminate") inProgress.push(issue);
    if (age >= staleDays) stale.push({ ...issue, staleDays: age });
  }

  stale.sort((a, b) => b.staleDays - a.staleDays);
  const byUpdatedDesc = (a, b) => new Date(b.updated) - new Date(a.updated);
  doneRecently.sort(byUpdatedDesc);
  inProgress.sort(byUpdatedDesc);
  blocked.sort(byUpdatedDesc);

  return {
    generatedAt: now.toISOString(),
    hoursBack,
    staleThresholdDays: staleDays,
    counts: {
      doneRecently: doneRecently.length,
      inProgress: inProgress.length,
      blocked: blocked.length,
      stale: stale.length,
      total: issues.length,
    },
    doneRecently,
    inProgress,
    blocked,
    stale,
    byAssignee: groupByAssignee([...doneRecently, ...inProgress, ...blocked]),
  };
}

export function groupByAssignee(issues) {
  const groups = {};
  for (const issue of issues) {
    if (!groups[issue.assignee]) groups[issue.assignee] = [];
    groups[issue.assignee].push(issue);
  }
  return groups;
}

function line(issue) {
  const bits = [`${issue.key}: ${issue.summary} [${issue.status}]`];
  if (issue.priority) bits.push(`priority ${issue.priority}`);
  if (issue.dueDate) bits.push(`due ${issue.dueDate}`);
  return `- ${bits.join(" · ")}`;
}

// Markdown standup draft. Deterministic output so tests can assert on it.
export function formatStandup(digest) {
  const out = [];
  out.push(`## Standup draft — ${digest.generatedAt.slice(0, 10)}`);
  out.push("");
  out.push(`### Done recently (last ${digest.hoursBack}h)`);
  out.push(...(digest.doneRecently.length ? digest.doneRecently.map(line) : ["- Nothing completed in this window."]));
  out.push("");
  out.push("### In progress");
  out.push(...(digest.inProgress.length ? digest.inProgress.map(line) : ["- Nothing in progress."]));
  out.push("");
  out.push("### Blocked");
  out.push(...(digest.blocked.length ? digest.blocked.map(line) : ["- No blockers reported."]));
  out.push("");
  out.push(`### Needs a nudge (stale ${digest.staleThresholdDays}+ days)`);
  if (digest.stale.length) {
    for (const s of digest.stale) out.push(`- ${s.key}: ${s.summary} — ${s.assignee}, untouched for ${s.staleDays}d`);
  } else {
    out.push("- Nothing stale. The ghost approves.");
  }
  out.push("");
  out.push(
    `_${digest.counts.doneRecently} done · ${digest.counts.inProgress} in progress · ` +
      `${digest.counts.blocked} blocked · ${digest.counts.stale} stale, from ${digest.counts.total} issues scanned._`
  );
  return out.join("\n");
}

// ADF (Atlassian Document Format) for a plain-text comment body.
export function textToAdf(text) {
  const paragraphs = text.split(/\n{2,}/).map((block) => ({
    type: "paragraph",
    content: block
      .split("\n")
      .flatMap((ln, i, arr) => {
        const nodes = ln ? [{ type: "text", text: ln }] : [];
        if (i < arr.length - 1) nodes.push({ type: "hardBreak" });
        return nodes;
      }),
  }));
  return { version: 1, type: "doc", content: paragraphs };
}
