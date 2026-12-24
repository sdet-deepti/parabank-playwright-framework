#!/usr/bin/env bash
# Open pull requests for each Jira story (incremental diffs). Run from WSL at repo root.
# Does not merge or change main. Uses SSH remote + gh CLI.
set -euo pipefail

REMOTE='git@github.com:sdet-deepti/parabank-playwright-framework.git'
JIRA='https://jira-mcp-test.atlassian.net/browse'

git remote set-url origin "$REMOTE"
git fetch origin

open_pr() {
  local base="$1" head="$2" title="$3" jira_key="$4"
  local body
  body=$(printf '%s\n' "## Summary" "${title} (incremental: \`${base}\` → \`${head}\`)." "" "## Jira" "${JIRA}/${jira_key}" "" "## Test plan" "- [ ] Run matching module from README.md" "- [ ] After opening PRs, run \`scripts/patch-pr-bodies.sh\` for full descriptions")

  if gh pr view --json number --jq .number "$head" 2>/dev/null | grep -q .; then
    echo "Skip (PR may exist for $head): gh pr list --search head:$head"
    return 0
  fi

  gh pr create --base "$base" --head "$head" --title "$title" --body "$body" || true
}

# KAN-11 is the framework snapshot on remote; first PR adds registration.
open_pr KAN-11 KAN-2 'feat(KAN-2): automate Registration module (REG_001–REG_017)' KAN-2
open_pr KAN-2 KAN-3 'feat(KAN-3): automate Login module (TC-LOG-01–13)' KAN-3
open_pr KAN-3 KAN-4 'feat(KAN-4): automate Open New Account (ONA_001–ONA_010)' KAN-4
open_pr KAN-4 KAN-5 'feat(KAN-5): automate Accounts Overview (AO_001–AO_011)' KAN-5
open_pr KAN-5 KAN-6 'feat(KAN-6): automate Transfer Funds (TF_001–TF_016)' KAN-6
open_pr KAN-6 KAN-7 'feat(KAN-7): automate Find Transactions (FT_001–FT_016)' KAN-7
open_pr KAN-7 KAN-8 'feat(KAN-8): automate Bill Pay (BP_001–BP_022)' KAN-8
open_pr KAN-8 KAN-9 'feat(KAN-9): automate Request Loan (RL_001–RL_018)' KAN-9
open_pr KAN-9 KAN-12 'feat(KAN-12): automate Logout module (LO_001–LO_011)' KAN-12
open_pr KAN-12 KAN-13 'feat(KAN-13): account services E2E (one login, one session)' KAN-13
open_pr KAN-13 main 'docs(KAN-1): presentation outline and Jira branch map' KAN-1

echo "Open PRs:"
gh pr list --state open --limit 20