## Summary
Automates **Transfer Funds**: between accounts, validation, and excess-amount handling (`TF_001`–`TF_016`). Documents `DEFECT-TF-01` when the demo site accepts invalid input.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-6

## Scope
- Requirements: `specs/transfer-funds/transfer-funds-requirements.md`
- Tests: `tests/parabank/5-transfer-funds.spec.ts`
- POM: `transfer-funds.page.ts`
- Data: `test-data/transfer-funds.data.ts`
- **Serial** spec: one `beforeAll` session via `ensureParabankSessionWithRetry`

## Test plan
- [ ] `npx playwright test tests/parabank/5-transfer-funds.spec.ts --project=chromium`
- [ ] Excess amount uses `available + 1`, not huge values