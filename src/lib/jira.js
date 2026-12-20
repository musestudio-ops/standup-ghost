import apiPkg, { route } from "@forge/api";
import { normalizeIssue } from "./standup.js";

// Forge's bundler can hand back the CJS namespace instead of the default
// export for @forge/api; unwrap defensively so api.asUser always resolves.
const api = apiPkg?.asUser ? apiPkg : apiPkg.default;

const FIELDS = ["summary", "status", "assignee", "updated", "created", "priority", "duedate", "labels"];

function projectClause(projectKey) {
  if (!projectKey) return "";
  const safe = String(projectKey).replace(/[^A-Za-z0-9_-]/g, "");
  return safe ? `project = "${safe}" AND ` : "";
}

// One JQL sweep covers the digest: recently-updated issues plus everything
// open, so stale detection sees quiet tickets too. Pages until exhausted
// (capped) using the current /search/jql endpoint.
export async function fetchIssues({ projectKey, hoursBack = 24, staleDays = 3, maxIssues = 500 } = {}) {
  const scope = projectClause(projectKey);
  const lookbackDays = Math.max(Math.ceil(hoursBack / 24), staleDays) + 1;
  const jql =
    `${scope}(updated >= -${lookbackDays}d OR statusCategory != Done) ` +
    `ORDER BY updated DESC`;

  const issues = [];
  let nextPageToken;
  do {
    const body = { jql, maxResults: 100, fields: FIELDS };
    if (nextPageToken) body.nextPageToken = nextPageToken;
    const res = await api.asApp().requestJira(route`/rest/api/3/search/jql`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Jira search failed (${res.status}): ${text.slice(0, 300)}`);
    }
    const data = await res.json();
    for (const raw of data.issues || []) issues.push(normalizeIssue(raw));
    nextPageToken = data.isLast ? undefined : data.nextPageToken;
  } while (nextPageToken && issues.length < maxIssues);

  return issues.slice(0, maxIssues);
}

export async function addComment(issueKey, adfBody) {
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ body: adfBody }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Comment failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return res.json();
}
