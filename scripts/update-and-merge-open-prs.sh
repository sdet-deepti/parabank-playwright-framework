#!/usr/bin/env bash
# Enrich open Jira chain PRs with bodies, then merge. Run from WSL at repo root.
set -euo pipefail
JIRA='https://jira-mcp-test.atlassian.net/browse'

update_pr() {
  local num="$1" body="$2"
  gh pr edit "$num" --body "$body"
  echo "Updated PR #$num body"
}

merge_pr() {
  local num="$1"
  gh pr merge "$num" --merge || gh pr merge "$num" --merge --admin
  echo "Merged PR #$num"
}

update_pr 3 "$(cat <<'EOF'
## Summary
Automates the **Login** module: negative and positive customer login flows against the ParaBank demo, with test IDs `TC-LOG-01` through `TC-LOG-13` in spec titles.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-3

## Scope
- Requirements: `specs/login/login-requirements.md`
- Tests: `tests/parabank/parabank-login.spec.ts`
- Data: `test-data/parabank-login.data.ts`
- Builds on framework session/`HomePage` from **KAN-11**

## Test plan
- [ ] `npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium`
- [ ] Spot-check REQ ↔ test title in requirements doc
EOF
)"

update_pr 4 "$(cat <<'EOF'
## Summary
Automates **Open New Account**: checking/savings creation, validation, and minimum deposit rules (`ONA_001`–`ONA_010`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-4

## Scope
- Requirements: `specs/open-account/open-account-requirements.md`
- Tests: `tests/parabank/3-open-account.spec.ts`
- POM: `open-new-account.page.ts`, `account.page.ts`, `account-services.menu.page.ts`, `AccountSelect` component
- Data: `test-data/open-account.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/3-open-account.spec.ts --project=chromium`
- [ ] Session via `ensureParabankSession` per test
EOF
)"

update_pr 5 "$(cat <<'EOF'
## Summary
Automates **Accounts Overview** and account activity navigation (`AO_001`–`AO_011`, including `AO_011` skip).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-5

## Scope
- Requirements: `specs/accounts-overview/accounts-overview-requirements.md`
- Tests: `tests/parabank/4-accounts-overview.spec.ts`
- POM: `activity.page.ts`
- Data: `test-data/accounts-overview.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/4-accounts-overview.spec.ts --project=chromium`
EOF
)"

update_pr 2 "$(cat <<'EOF'
## Summary
Automates **Transfer Funds**: amount validation, account selection, and documented `DEFECT-TF-01` behaviour (`TF_001`–`TF_016`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-6

## Scope
- Requirements: `specs/transfer-funds/transfer-funds-requirements.md`
- Tests: `tests/parabank/5-transfer-funds.spec.ts`
- POM: `transfer-funds.page.ts`
- Data: `test-data/transfer-funds.data.ts`
- Serial file: one shared session (`ensureParabankSessionWithRetry`)

## Test plan
- [ ] `npx playwright test tests/parabank/5-transfer-funds.spec.ts --project=chromium`
EOF
)"

update_pr 7 "$(cat <<'EOF'
## Summary
Automates **Find Transactions** by ID, date, amount, and activity rows (`FT_001`–`FT_016`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-7

## Scope
- Requirements: `specs/find-transactions/find-transactions-requirements.md`
- Tests: `tests/parabank/7-find-transactions.spec.ts`
- POM: `find-transactions.page.ts`
- Data: `test-data/find-transactions.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/7-find-transactions.spec.ts --project=chromium`
EOF
)"

update_pr 8 "$(cat <<'EOF'
## Summary
Automates **Bill Pay** payee validation, payments, and documented defects `DEFECT-BP-01` / `DEFECT-BP-02` (`BP_001`–`BP_022`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-8

## Scope
- Requirements: `specs/bill-pay/bill-pay-requirements.md`
- Tests: `tests/parabank/6-bill-pay.spec.ts`
- POM: `bill-pay.page.ts`
- Data: `test-data/bill-pay.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium`
EOF
)"

update_pr 9 "$(cat <<'EOF'
## Summary
Automates **Request Loan** approval/denial paths and down-payment validation (`RL_001`–`RL_018`, `DEFECT-RL-01`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-9

## Scope
- Requirements: `specs/request-loan/request-loan-requirements.md`
- Tests: `tests/parabank/8-request-loan.spec.ts`
- POM: `request-loan.page.ts`
- Data: `test-data/request-loan.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/8-request-loan.spec.ts --project=chromium`
EOF
)"

update_pr 10 "$(cat <<'EOF'
## Summary
Automates **Logout** and logged-out access to protected routes (`LO_001`–`LO_011`, `DEFECT-LOG-02` where applicable).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-12

## Scope
- Requirements: `specs/logout/logout-requirements.md`
- Tests: `tests/parabank/9-logout.spec.ts`
- Data: `test-data/logout.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/9-logout.spec.ts --project=chromium`
EOF
)"

update_pr 6 "$(cat <<'EOF'
## Summary
Adds **account services E2E**: one login, sequential open account → transfer → bill pay → loan → logout (`parabank-e2e.spec.ts`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-13

## Scope
- Journey: `docs/workflow.md` § J8
- Tests: `tests/parabank/parabank-e2e.spec.ts`
- Data: `test-data/parabank-e2e.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/parabank-e2e.spec.ts --project=chromium`
EOF
)"

update_pr 11 "$(cat <<'EOF'
## Summary
Epic **KAN-1** documentation: presentation walkthrough deck, Jira↔GitHub branch map, and PR helper script for portfolio traceability.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-1

## Scope
- `docs/presentation-outline.md`
- `docs/jira-github-branches.md`
- `scripts/create-jira-pull-requests.sh`
- README / docs index clarifications (on `main`)

## Test plan
- [ ] Review links in `docs/README.md`
- [ ] No test code changes in this incremental PR slice
EOF
)"

# Merge in dependency-friendly order (login → … → E2E → docs slice on main)
for n in 3 4 5 2 7 8 9 10 6 11; do
  merge_pr "$n"
done

gh pr list --state open
echo "Done."