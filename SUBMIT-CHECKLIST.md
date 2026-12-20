# Standup Ghost — Submit Checklist (Codegeist 2026)

Deadline: **Dec 22, 2026 12:00 PT (Dec 23, 01:30 IST)** · Submit target: Dec 22, 10:00 PT

## Done (Dec 20, 2026)
- [x] Forge app written fresh: `rovo:agent` (Standup Ghost) + 3 actions + `rovo:mcp` (2 tools) + `jira:globalPage` + daily `scheduledTrigger`; `app.rovo` metadata included.
- [x] Pure digest engine + 5 unit tests passing (`npm test`), lint clean, manifest YAML valid (module shapes verified against developer.atlassian.com docs fetched Dec 20).
- [x] Repo live: https://github.com/musestudio-ops/standup-ghost (public, MIT, AI disclosure in README). Commits: ece8ffc, 40ce468.
- [x] Demo video rendered: `standup-ghost-demo.mp4` (3:15, 1280×720, captioned) + `DEMO-SCRIPT.md`. UI scenes are faithful mock renders (site not yet provisioned); test scene shows real test output.
- [x] Devpost text ready: `DEVPOST.md` (all 5 criteria). Judge instructions: `JUDGE-INSTRUCTIONS.md`.

## Blocked on Atlassian account (owner password captures in progress)
1. Owner completes Secure Vault captures: "Atlassian — Muse Studio" + "Devpost — Muse Studio".
2. Browser: finish Atlassian signup → free developer license → create Jira site (Rovo on) → create API token `standup-ghost-forge` (store via Secure Vault/connector surrogate, never in files).
3. Deploy: `FORGE_EMAIL=dummyprofilethree3@gmail.com FORGE_API_TOKEN=<token> SITE=<site>.atlassian.net bash deploy.sh`
   - `deploy.sh` runs tests → `forge register` (writes real app id) → `forge deploy` → `forge install`.
   - Run `forge lint` first after login; fix any manifest nits it flags.
4. Seed demo data (4–5 issues: one Done today, one In Progress, one Blocked, one stale) per JUDGE-INSTRUCTIONS.md §2.
5. Smoke test: Rovo agent digest + stale + confirmed post; global page; MCP tool call (enable exposure in admin first).
6. Installation link: Developer Console → app → Distribute → generate link. Paste into DEVPOST.md + Devpost form.
7. (Optional, if time) Re-record demo scenes live per DEMO-SCRIPT.md; else upload rendered MP4.
8. Upload video to YouTube @musestudio-ops (public): "Standup Ghost — Rovo Agent + MCP Standups for Jira (Codegeist 2026 Demo)".
9. Devpost submit: category **Apps for Business Teams**, bonus **Rovo agent + MCP**, paste DEVPOST.md, add video URL + installation link + judge instructions. Verify status "Submitted" + screenshot.

## Rejection traps to double-check before submit
- Installation link installs cleanly on a fresh site (test it).
- Video explicitly shows Rovo agent AND MCP bonus (scenes 4 + 8 do).
- App built on Forge post-Oct 27, 2026 (yes — built Dec 20, 2026; manifest + modules present).
