#!/usr/bin/env bash
set -euo pipefail
# Merge chained Jira PRs (skip already merged)
for n in 3 4 5 2 7 8 9 10 6 11; do
  state=$(gh pr view "$n" --json state -q .state)
  if [[ "$state" == "OPEN" ]]; then
    gh pr merge "$n" --merge
    echo "merged PR #${n}"
  else
    echo "skip PR #${n} (state=$state)"
  fi
done
gh pr list --state open