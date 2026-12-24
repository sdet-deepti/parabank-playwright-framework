#!/usr/bin/env bash
set -euo pipefail
REPO='sdet-deepti/parabank-playwright-framework'
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  jq -n --rawfile b "scripts/pr-bodies/pr-${n}.md" '{body: $b}' |
    gh api "repos/${REPO}/pulls/${n}" -X PATCH --input - >/dev/null
  echo "updated PR #${n}"
done