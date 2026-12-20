# Standup Ghost — Demo Video Script (<5 min)

Format: rendered walkthrough (PIL frames + ffmpeg, captioned, no TTS in VM).
Honesty note: Atlassian dev-site deployment was still provisioning when this
video was rendered, so UI scenes are faithful mock renders of the shipped
screens, and the test scene shows real `npm test` output. After deploy, the
same script can be re-recorded live 1:1 — scene order and captions unchanged.

| # | Scene (duration) | On screen | Caption / narration |
|---|---|---|---|
| 1 | Title (8s) | Ghost logo, "Standup Ghost — your standup writes itself" | "Standup Ghost: a Rovo agent that drafts your standup from real Jira activity." |
| 2 | The problem (12s) | Standup meeting clock, blank notes | "Every standup starts with people reconstructing yesterday from memory. Jira already knows. Standup Ghost reads the record." |
| 3 | Install (15s) | Terminal: `SITE=… bash deploy.sh` → deploy + install output | "Install is one command. Register, deploy, install — or use the installation link." |
| 4 | Rovo agent (30s) | Rovo chat: "Draft today's standup" → grouped draft with issue keys | "Ask the Standup Ghost agent in Rovo. It calls Forge actions and returns Done, In progress, Blocked — grouped by person, issue keys on every line." |
| 5 | The nudge (20s) | Chat follow-up: stale list, oldest first | "Then the part humans forget: tickets going stale. APP-5, untouched for seven days. The ghost ends every standup with the nudge." |
| 6 | Post with confirmation (20s) | Agent asks to confirm APP-1 → comment appears on issue | "Posting is human-confirmed. The agent never writes to Jira unprompted." |
| 7 | Global page (20s) | Jira page: 4 counters, per-person list, nudge list | "Prefer a board? The Jira global page shows the same digest at a glance." |
| 8 | MCP bonus (30s) | External MCP client calling `get-standup-digest` + `find-stale-tickets` | "Bonus: the same actions are MCP tools. Any MCP client — or a Rovo Studio agent — can pull standup state as data." |
| 9 | Under the hood (20s) | Architecture diagram + real `npm test` output (5 passing) | "One pure digest engine behind every surface, unit-tested with fixture issues. One JQL sweep sees both fresh activity and quiet tickets." |
| 10 | Close (10s) | Logo + repo URL + "MIT · Codegeist 2026" | "Standup Ghost. The ghost works overnight; the team just shows up." |

Total ≈ 3:05. Upload: YouTube @musestudio-ops, public, title
"Standup Ghost — Rovo Agent + MCP Standups for Jira (Codegeist 2026 Demo)".
