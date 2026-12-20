# Standup Ghost — Judge Installation & Testing Instructions

Codegeist 2026 · Category: **Apps for Business Teams** · Bonus prizes: **Rovo agent**, **MCP server app**

## What you need

- A Jira Cloud site with **Rovo enabled** (Standard plan or above, or a free Atlassian Cloud developer-license site).
- Node.js 22+ and a Forge CLI login (`forge login`) **only if** you install from source. If an installation link is provided in the Devpost submission, use that instead and skip to step 3.

## 1. Install from source (2 minutes)

```bash
git clone https://github.com/musestudio-ops/standup-ghost
cd standup-ghost
npm install
SITE=your-site.atlassian.net bash deploy.sh
```

`deploy.sh` registers the app on first run (Forge assigns the app id), runs the unit tests, deploys to production, and installs on your Jira site. Approve the requested scopes when prompted: `read:jira-work`, `read:jira-user`, `write:jira-work`, `storage:app`, `read:chat:rovo`.

## 2. Seed a little data (optional but recommended)

On an empty site the digest is honest but boring. For a richer demo, create 4–5 issues in any project: move one to Done today, leave one In Progress, set one to a Blocked status (or add the `blocked` label), and backdate nothing — staleness uses last-updated time, so any untouched open issue older than 3 days counts.

## 3. Test the Rovo agent (bonus prize: Rovo agent)

1. Open **Rovo** in Jira and pick the **Standup Ghost** agent.
2. Ask: *"Draft today's standup for my team"* → expect a grouped draft with issue keys and a stale count at the end.
3. Ask: *"Which tickets are going stale?"* → expect the stale list, oldest first.
4. Ask: *"Post that draft on APP-1"* (use a real key) → the agent confirms the target, then posts the draft as a comment. Check the issue to see the comment.

## 4. Test the global page

In Jira, open **Apps → Standup Ghost**. You should see four counters (Done 24h / In progress / Blocked / Stale), a per-person breakdown, and the "Needs a nudge" list. **Refresh digest** recomputes live.

## 5. Test the MCP tools (bonus prize: MCP server app)

The app exposes two MCP tools — `get-standup-digest` and `find-stale-tickets` — via its `rovo:mcp` module.

1. In **Atlassian Administration → Apps → Connected apps**, open Standup Ghost and enable tool exposure for your site.
2. Point any MCP-compatible client at:
   `https://mcp.atlassian.com/forge/<app-id>` (the UUID from `app.id` in `manifest.yml` after registration).
3. Complete the OAuth consent (pick the site where the app is installed), then call `get-standup-digest` with `{}` or `{"projectKey": "APP", "hoursBack": 48}`.

The same tools are also available to custom agents in **Rovo Studio** without the external-exposure step.

## 6. Verify the overnight snapshot

The app registers a daily scheduled trigger that stores a digest snapshot in Forge storage. After the first daily run, the global page header shows "Overnight snapshot saved …". (Trigger timing is platform-scheduled; the page always computes live data regardless.)

## Troubleshooting

- **Agent not visible in Rovo:** confirm Rovo is enabled on the site and the app finished installing (Apps → Manage apps).
- **Empty digest:** the app only sees issues the installing user/app can access; seed data per step 2.
- **MCP client cannot connect:** tool exposure is off by default — complete step 5.1, and confirm the app id in the URL matches the deployed app.

## Source & tests

Public repo: https://github.com/musestudio-ops/standup-ghost (MIT). `npm test` runs 5 unit tests over the digest engine with fixture issues — no network needed.
