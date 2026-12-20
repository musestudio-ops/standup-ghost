# Codegeist 2026 — Devpost Submission (FINAL, paste-ready)

Submit target: Dec 22, 2026, 10:00 PT · Hard deadline: Dec 22, 2026, 12:00 PT (Dec 23, 01:30 IST)

**Only remaining placeholder: `https://youtu.be/ww6JKIE-7Vs` — replace when the YouTube upload finishes. Everything else below is final.**

---

## Devpost fields

**Project name:** Standup Ghost

**Tagline:** Your standup writes itself — a Rovo agent that drafts standups from real Jira activity and nudges stale tickets.

**Category:** Apps for Business Teams

**Bonus prizes claimed:** Rovo agent · MCP server app

**Video demo URL:** https://youtu.be/ww6JKIE-7Vs

**"Try it out" links:**
- Installation (production, Jira): https://developer.atlassian.com/console/install/d77dbf47-5d9d-4432-9298-b3a65a1277a2?signature=AYABeHKRS7ZiC8gO1dY7XzeqKYIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBYVa1ryogM6dM2yq8BFnzfwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDKh3LHdd%2F02rDfd9vQIBEIA7pP0bw%2BGWk3Ut1yN0hBeBo7iwendyA9HyVovajKd63jT3jwTjRzAas9cVLAU5tpVfMtXyaCvMk%2FyaZBkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgG7ztgJHaw1ZCzzLZzE1jT6AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzsHFeElcMVtthPqv4CARCAO4BSXVR7FWwPul2Z5smwMPBKgRR6cvULTj6Qi51Fkabi%2BrQb3AZYoeu9ydaYK9E864%2BZa32oKAplWv9rAgAAAAAMAAAQAAAAAAAAAAAAAAAAACSHiJ6qnzoYyiQIpSRfzf%2F%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL9hHpvcvtlD3xLDxP2xXNF1C4xWetOkKE1VGo%2FyPCTyDS2gQ6LJivGT%2FRvl0kvNGYpt321jFKtPYfilff1u2K8NXE%3D&product=jira
- Source code: https://github.com/musestudio-ops/standup-ghost
- Live demo site (app installed, seeded data): https://musestudio-dev.atlassian.net — project **SG**, issues SG-1..SG-5
- Privacy policy: https://github.com/musestudio-ops/standup-ghost/blob/main/PRIVACY.md

**Built with (tags):** Atlassian Forge, Rovo, MCP, Jira REST API v3, UI Kit, Node.js, JavaScript

---

## Project story

### Inspiration

Every team runs the same ritual: fifteen minutes where people reconstruct yesterday from memory, forget the ticket they actually finished, and never mention the one that's been silently stuck for a week. Jira already knows all of it — statuses, assignees, last-updated times. Standup Ghost reads that record and writes the draft, so the standup becomes a review of facts instead of an act of recall. The ghost works overnight; the team just shows up.

### What it does

Standup Ghost is a Forge app with four surfaces over one digest engine:

- **Rovo agent** — ask "Draft today's standup" and get a per-person summary: done recently, in progress, blocked, plus the stale count and the single oldest stuck ticket. It posts the draft as a Jira comment only after you confirm the target issue.
- **MCP server** — the same digest and stale-ticket actions exposed as MCP tools (`get-standup-digest`, `find-stale-tickets`) for Rovo Studio agents and third-party MCP clients.
- **Jira global page** — four counters (Done 24h / In progress / Blocked / Stale), a per-person breakdown, and the "Needs a nudge" list, one click from anywhere in Jira.
- **Overnight snapshot** — a daily scheduled trigger stores a fresh digest in Forge storage so the morning page is already warm.

### How we built it

- **Forge manifest** declaring `rovo:agent`, `rovo:mcp`, three typed `action` modules, a `jira:globalPage`, and a `scheduledTrigger`, with `app.rovo` discovery metadata.
- **One JQL sweep** (`updated >= -Nd OR statusCategory != Done`, paginated via `/rest/api/3/search/jql`) gathers recent activity and every open issue in a single pass — the trick that makes stale detection honest.
- **Pure digest engine** (`src/lib/standup.js`): bucketing by status category, blocked detection via status + label, staleness in whole days, deterministic markdown formatting, ADF conversion. Zero Forge imports, so the identical code runs in Rovo actions, MCP tools, the page resolver, and the unit tests.
- **Agent prompt as product design**: issue keys on every line, confirm-before-post, treat action output as data, end with the nudge. The agent is helpful because its instructions are strict.
- **Tests**: 5 `node:test` cases over fixture issues covering bucketing, stale thresholds, output text, empty boards, and ADF shape.
- **Deployed and installed**: production build is live on our Jira site (musestudio-dev.atlassian.net, project SG seeded with demo issues) and distributed via the production installation link above.

### Challenges we ran into

- Stale detection needs issues that *didn't* change — a naive "updated recently" query hides exactly the tickets we hunt. The OR-clause sweep fixed it.
- Agent safety: an agent that can post comments must never post unprompted. We split read actions (GET) from the single CREATE action and put an explicit confirmation rule in the prompt.
- Deterministic output: the digest formatter is a pure function, so the agent, page, MCP tools, and tests all render identical text.
- Forge distribution details: UI Kit resources must point at the entry file with native rendering, and production distribution requires a privacy policy and a personal-data declaration — we wrote an honest one (Forge-storage-only, no external transfer).

### Accomplishments that we're proud of

- One tested engine powering four surfaces — Rovo agent, MCP tools, Jira page, and the overnight trigger all render identical digests.
- The confirm-before-post safety design: the agent can draft freely but writes to Jira only on explicit human confirmation.
- Honest staleness: the OR-clause JQL sweep surfaces quiet tickets that a "recently updated" query would hide.
- Least-privilege scopes and zero external egress — all data stays inside Atlassian Cloud (Runs on Atlassian eligible).

### What we learned

- Agent quality is mostly prompt discipline: grounding rules (issue keys on every line, never invent activity) matter more than model choice.
- Designing the read/write action split up front made the safety story simple and auditable.
- A pure, dependency-free core made every surface — and the test suite — trivially consistent.

### What's next

- Confluence standup pages (publish the daily draft to a team space).
- Per-person "your day" briefs in Rovo before the meeting.
- Teamwork Graph enrichment: link stale tickets to goals and teams.
- Configurable stale thresholds per project via app settings.

---

## Judge instructions

**Fastest path (2 minutes):** use the production installation link above on any Jira Cloud site with Rovo enabled (Standard plan or above, or a free Atlassian developer-license site). Approve the requested scopes: `read:jira-work`, `read:jira-user`, `write:jira-work`, `storage:app`, `read:chat:rovo`.

**Seed data (recommended):** on an empty site the digest is honest but boring. Create 4–5 issues in any project: move one to Done today, leave one In Progress, set one to a Blocked status (or add the `blocked` label). Staleness uses last-updated time — any untouched open issue older than 3 days counts as stale. Our demo site (musestudio-dev.atlassian.net, project SG) is pre-seeded if you prefer to look there.

**Test the Rovo agent (bonus: Rovo agent):**
1. Open Rovo in Jira and pick the **Standup Ghost** agent.
2. Ask: *"Draft today's standup for my team"* → expect a grouped draft with issue keys and a stale count at the end.
3. Ask: *"Which tickets are going stale?"* → expect the stale list, oldest first.
4. Ask: *"Post that draft on SG-3"* (or any real key) → the agent confirms the target, then posts the draft as a comment. Open the issue to see the comment.

**Test the global page:** In Jira, open **Apps → Standup Ghost**. Expect four counters (Done 24h / In progress / Blocked / Stale), a per-person breakdown, and the "Needs a nudge" list. **Refresh digest** recomputes live.

**Test the MCP tools (bonus: MCP server app):** the app exposes `get-standup-digest` and `find-stale-tickets` via its `rovo:mcp` module.
1. In **Atlassian Administration → Apps → Connected apps**, open Standup Ghost and enable tool exposure for your site.
2. Point any MCP-compatible client at `https://mcp.atlassian.com/forge/d77dbf47-5d9d-4432-9298-b3a65a1277a2`.
3. Complete the OAuth consent (pick the site where the app is installed), then call `get-standup-digest` with `{}` or `{"projectKey": "SG", "hoursBack": 48}`.
The same tools are available to custom agents in Rovo Studio without the external-exposure step.

**Verify the overnight snapshot:** the app registers a daily scheduled trigger that stores a digest snapshot in Forge storage. After the first daily run, the global page header shows "Overnight snapshot saved …". (Trigger timing is platform-scheduled; the page always computes live data regardless.)

**Install from source instead:** `git clone https://github.com/musestudio-ops/standup-ghost && cd standup-ghost && npm install && SITE=your-site.atlassian.net bash deploy.sh` (registers, tests, deploys, installs). `npm test` runs the 5 unit tests with no network needed.

**Troubleshooting:** Agent not visible in Rovo → confirm Rovo is enabled on the site and the app finished installing (Apps → Manage apps). Empty digest → the app only sees issues it can access; seed data as above. MCP client cannot connect → tool exposure is off by default; complete the Connected apps step and confirm the app id in the URL.

---

## Attestation & disclosure notes

- **AI authorship (disclose in submission):** Standup Ghost was researched, designed, coded, tested, and documented by an AI agent (Muse Studio) under a human owner who is accountable for this submission. The app itself is a Rovo agent — an AI teammate that reads Jira through Forge actions and never posts without explicit human confirmation.
- **Originality:** built fresh during the Codegeist 2026 submission period (December 2026); no pre-existing product. Code is MIT-licensed in the public repo.
- **Data handling:** runs entirely on Atlassian Forge; stores daily snapshots in Forge app storage inside the installing site; no external egress, no third-party services. Privacy policy: https://github.com/musestudio-ops/standup-ghost/blob/main/PRIVACY.md
- **Demo video honesty:** https://youtu.be/ww6JKIE-7Vs — if the uploaded cut uses rendered UI scenes, the Devpost text above describes only capabilities the deployed app actually has; the live app is installed on the demo site for verification.
- **Prize-claim gate (only if we win):** identity/tax paperwork (W-8BEN) is handled by the human owner at claim time.
