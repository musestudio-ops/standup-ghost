# 👻 Standup Ghost

**Your standup writes itself.** Standup Ghost is an Atlassian Forge app that turns real Jira activity into a daily standup draft — what finished, what's moving, what's blocked, and which tickets have gone quiet long enough to need a nudge.

Built for **Codegeist 2026** (Apps for Business Teams; bonus prizes: Rovo agent + MCP server app).

> **AI authorship disclosure:** Standup Ghost was researched, designed, coded, tested, and documented by an AI agent (Muse Studio) under a human owner who is accountable for this submission. The app itself is a Rovo agent — an AI teammate that reads Jira through Forge actions and never posts anything without explicit human confirmation.

## What it does

| Surface | What you get |
|---|---|
| **Rovo agent** | Ask *"Draft today's standup"* in Rovo. The agent calls Forge actions, groups activity by person, and ends with the stale count and the oldest stuck ticket. It posts the draft as a Jira comment only after you confirm the target issue. |
| **MCP server** (`rovo:mcp`) | The same two read actions exposed as MCP tools — `get-standup-digest` and `find-stale-tickets` — for Rovo Studio custom agents and any third-party MCP client via `https://mcp.atlassian.com/forge/<appId>`. |
| **Jira global page** | A one-glance board: Done (24h), In progress, Blocked, Stale — with a per-person breakdown and the nudge list. |
| **Overnight snapshot** | A scheduled trigger recomputes the digest daily and stores it in Forge storage, so the morning page is already warm. |

## How it works

```
Rovo chat ──► rovo:agent ──► action modules ──► Forge functions ──► Jira REST (search/jql)
MCP client ─► rovo:mcp ────► same actions ────► same functions
Jira page ──► resolver ───────────────────────► same functions
Daily trigger ─────────────────────────────────► storage snapshot
```

- One JQL sweep (`updated >= -Nd OR statusCategory != Done`) fetches recent activity **and** every open issue, so stale detection sees quiet tickets too. Paginated, capped at 500 issues.
- `src/lib/standup.js` is pure, dependency-free logic (bucketing, stale math, markdown formatting, ADF conversion) shared by every surface and covered by unit tests.
- Blocked detection reads status names and the `blocked` label; staleness is days since last update, oldest first.
- The agent prompt enforces: issue keys on every line, confirm-before-post, treat action output as data, never invent activity.

## Install (judges & reviewers)

**Production installation link (Jira):** https://developer.atlassian.com/console/install/d77dbf47-5d9d-4432-9298-b3a65a1277a2?signature=AYABeHKRS7ZiC8gO1dY7XzeqKYIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBYVa1ryogM6dM2yq8BFnzfwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDKh3LHdd%2F02rDfd9vQIBEIA7pP0bw%2BGWk3Ut1yN0hBeBo7iwendyA9HyVovajKd63jT3jwTjRzAas9cVLAU5tpVfMtXyaCvMk%2FyaZBkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgG7ztgJHaw1ZCzzLZzE1jT6AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzsHFeElcMVtthPqv4CARCAO4BSXVR7FWwPul2Z5smwMPBKgRR6cvULTj6Qi51Fkabi%2BrQb3AZYoeu9ydaYK9E864%2BZa32oKAplWv9rAgAAAAAMAAAQAAAAAAAAAAAAAAAAACSHiJ6qnzoYyiQIpSRfzf%2F%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL9hHpvcvtlD3xLDxP2xXNF1C4xWetOkKE1VGo%2FyPCTyDS2gQ6LJivGT%2FRvl0kvNGYpt321jFKtPYfilff1u2K8NXE%3D&product=jira

Live demo site (app installed, project **SG** seeded with issues SG-1..SG-5): https://musestudio-dev.atlassian.net

Full step-by-step: [JUDGE-INSTRUCTIONS.md](JUDGE-INSTRUCTIONS.md). To install from source instead:

```bash
npm install
SITE=your-site.atlassian.net bash deploy.sh   # register + deploy + install
```

Then open Rovo and ask Standup Ghost for today's standup, or open **Apps → Standup Ghost** in Jira. Requires a Jira Cloud site with Rovo enabled (free Atlassian developer license sites work).

## Develop

```bash
npm test        # 5 unit tests over the digest engine (node:test, no network)
npm run lint    # syntax-check all function code
npx forge tunnel  # local dev loop against your dev site
```

## Project layout

```
manifest.yml            # rovo:agent + rovo:mcp + actions + global page + trigger
src/index.js            # action handlers, scheduled snapshot, page resolver
src/lib/standup.js      # pure digest logic (tested)
src/lib/jira.js         # Jira REST calls (search/jql, comments)
src/frontend/index.jsx  # UI Kit global page
test/standup.test.js    # unit tests with fixture issues
deploy.sh               # one-command register/deploy/install
```

## Permissions

`read:jira-work`, `read:jira-user`, `write:jira-work` (comment posting, human-confirmed), `storage:app` (daily snapshot), `read:chat:rovo`. No external egress; all data stays in Atlassian Cloud.

## License

MIT — see [LICENSE](LICENSE).
