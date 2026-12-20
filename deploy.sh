#!/usr/bin/env bash
# Standup Ghost — one-command deploy.
# Prereqs: Node 22+, Forge CLI logged in (`forge login`), an Atlassian Cloud
# site with Jira + Rovo enabled (free developer license sites qualify).
# Usage:  SITE=your-site.atlassian.net bash deploy.sh
set -euo pipefail

SITE="${SITE:?Set SITE=your-site.atlassian.net}"
ENVIRONMENT="${ENVIRONMENT:-production}"

echo "==> Installing dependencies"
npm install

echo "==> Running unit tests"
npm test

# First run only: register the app so Forge assigns a real app id
# (replaces the placeholder in manifest.yml). No-op afterwards.
if grep -q "00000000-0000-0000-0000-000000000000" manifest.yml; then
  echo "==> Registering app with Forge (first run)"
  npx forge register
fi

echo "==> Deploying to ${ENVIRONMENT}"
npx forge deploy -e "${ENVIRONMENT}"

echo "==> Installing on ${SITE} (Jira)"
npx forge install --site "${SITE}" --product jira --environment "${ENVIRONMENT}" --non-interactive || \
  npx forge install --site "${SITE}" --product jira --environment "${ENVIRONMENT}"

echo "==> Done. Next steps:"
echo "    1. Open Rovo on ${SITE} and ask Standup Ghost: 'Draft today's standup'"
echo "    2. Open Apps > Standup Ghost in Jira for the global page"
echo "    3. MCP endpoint: https://mcp.atlassian.com/forge/<app-id-from-manifest>"
echo "       (enable tool exposure in Atlassian Administration > Connected apps)"
echo "    4. For judge installation links: Developer Console > your app > Distribute"
