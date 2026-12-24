## Summary
Adds **account services E2E**: single login then open savings → transfer → bill pay → denied loan → logout (`parabank-e2e.spec.ts`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-13

## Scope
- Journey design: [docs/workflow.md](docs/workflow.md) § J8
- Tests: `tests/parabank/parabank-e2e.spec.ts`
- Data: `test-data/parabank-e2e.data.ts` (amounts/payee; accounts from live customer)

## Test plan
- [ ] `npx playwright test tests/parabank/parabank-e2e.spec.ts --project=chromium`