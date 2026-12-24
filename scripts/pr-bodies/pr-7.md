## Summary
Automates **Find Transactions** by ID, date range, amount, and activity rows (`FT_001`–`FT_016`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-7

## Scope
- Requirements: `specs/find-transactions/find-transactions-requirements.md`
- Tests: `tests/parabank/7-find-transactions.spec.ts`
- POM: `find-transactions.page.ts`
- Data: `test-data/find-transactions.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/7-find-transactions.spec.ts --project=chromium`
- [ ] Row counts wait on transactions HTTP response