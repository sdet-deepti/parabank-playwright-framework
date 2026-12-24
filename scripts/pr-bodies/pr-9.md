## Summary
Automates **Request Loan**: approved/denied paths, down payment vs balance, and validation (`RL_001`–`RL_018`; `DEFECT-RL-01`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-9

## Scope
- Requirements: `specs/request-loan/request-loan-requirements.md`
- Tests: `tests/parabank/8-request-loan.spec.ts`
- POM: `request-loan.page.ts` with `waitForOutcome()`
- Data: `test-data/request-loan.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/8-request-loan.spec.ts --project=chromium`