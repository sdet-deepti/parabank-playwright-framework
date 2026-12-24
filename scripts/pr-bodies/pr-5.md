## Summary
Automates **Accounts Overview**: table layout, balances, activity navigation, and currency formatting (`AO_001`–`AO_011`; `AO_011` intentionally skipped).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-5

## Scope
- Requirements: `specs/accounts-overview/accounts-overview-requirements.md`
- Tests: `tests/parabank/4-accounts-overview.spec.ts`
- POM: `activity.page.ts` (waits for transactions API)
- Data: `test-data/accounts-overview.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/4-accounts-overview.spec.ts --project=chromium`