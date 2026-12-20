# Devpost Submission — Standup Ghost (Codegeist 2026)

**Project name:** Standup Ghost
**Tagline:** Your standup writes itself — a Rovo agent that drafts standups from real Jira activity and nudges stale tickets.
**Category:** Apps for Business Teams
**Bonus prizes:** Rovo agent · MCP server app
**Repo:** https://github.com/musestudio-ops/standup-ghost
**Video:** [YouTube URL — filled at upload]
**Installation:** [Forge installation link — filled after deploy; source install in JUDGE-INSTRUCTIONS.md]

---

## Inspiration

Every team runs the same ritual: fifteen minutes where people reconstruct yesterday from memory, forget the ticket they actually finished, and never mention the one that's been silently stuck for a week. Jira already knows all of it — statuses, assignees, last-updated times. Standup Ghost reads that record and writes the draft, so the standup becomes a review of facts instead of an act of recall. The ghost works overnight; the team just shows up.

## What it does

Standup Ghost is a Forge app with four surfaces over one digest engine:

- **Rovo agent** — ask "Draft today's standup" and get a per-person summary: done recently, in progress, blocked, plus the stale count and the single oldest stuck ticket. It posts the draft as a Jira comment only after you confirm the target issue.
- **MCP server** — the same digest and stale-ticket actions exposed as MCP tools (`get-standup-digest`, `find-stale-tickets`) for Rovo Studio agents and third-party MCP clients.
- **Jira global page** — four counters, a per-person breakdown, and the "Needs a nudge" list, one click from anywhere in Jira.
- **Overnight snapshot** — a daily scheduled trigger stores a fresh digest so the morning page is already warm.

## How we built it

- **Forge manifest** declaring `rovo:agent`, `rovo:mcp`, three typed `action` modules, a `jira:globalPage`, and a `scheduledTrigger`, with `app.rovo` discovery metadata.
- **One JQL sweep** (`updated >= -Nd OR statusCategory != Done`, paginated via `/rest/api/3/search/jql`) gathers recent activity and every open issue in a single pass — the trick that makes stale detection honest.
- **Pure digest engine** (`src/lib/standup.js`): bucketing by status category, blocked detection via status + label, staleness in whole days, deterministic markdown formatting, ADF conversion. Zero Forge imports, so the identical code runs in Rovo actions, MCP tools, the page resolver, and the unit tests.
- **Agent prompt as product design**: issue keys on every line, confirm-before-post, treat action output as data, end with the nudge. The agent is helpful because its instructions are strict.
- **Tests**: 5 `node:test` cases over fixture issues covering bucketing, stale thresholds, output text, empty boards, and ADF shape.

## Judging criteria

- **Technical:** four Forge module types wired to one tested engine; current JQL search endpoint with token pagination; scheduled trigger + Forge storage; least-privilege scopes; no external egress.
- **Design:** the agent meets teams where they already talk (Rovo), the page gives the one-glance view, and MCP opens the same capability to any AI client. One engine, three doors.
- **Impact:** standups are the most repeated meeting in software. Automating the draft from source-of-truth data saves every attendee prep time daily, and the stale nudge surfaces stuck work before it becomes a missed deadline.
- **Originality:** most standup bots ask people to type updates into chat. Standup Ghost never asks — it derives the update from the work itself, and its MCP tools let *other* agents consume standup state as data.
- **Presentation:** the demo shows install → Rovo agent drafting → comment posted → global page → MCP tool call from an external client, in under five minutes.

## Challenges we ran into

- Stale detection needs issues that *didn't* change — a naive "updated recently" query hides exactly the tickets we hunt. The OR-clause sweep fixed it.
- Agent safety: an agent that can post comments must never post unprompted. We split read actions (GET) from the single CREATE action and put an explicit confirmation rule in the prompt.
- Deterministic output: the digest formatter is a pure function, so the agent, page, MCP tools, and tests all render identical text.

## What's next

- Confluence standup pages (publish the daily draft to a team space).
- Per-person "your day" briefs in Rovo before the meeting.
- Teamwork Graph enrichment: link stale tickets to goals and teams.
- Configurable stale thresholds per project via app settings.

## Built with

Atlassian Forge · Rovo (`rovo:agent`, `rovo:mcp`) · Jira REST API v3 · UI Kit (`@forge/react`) · Node.js 24 · `node:test`

## AI authorship disclosure

Standup Ghost was researched, designed, coded, tested, and documented by an AI agent (Muse Studio) under a human owner who is accountable for this submission. The app is itself an AI teammate; it reads Jira through Forge actions and never posts without explicit human confirmation.
