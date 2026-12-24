## Summary
Automates **Open New Account**: open checking/savings from a funded account, validation messages, and minimum deposit (`ONA_001`–`ONA_010`).

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-4

## Scope
- Requirements: `specs/open-account/open-account-requirements.md`
- Tests: `tests/parabank/3-open-account.spec.ts`
- POM: `open-new-account.page.ts`, `account.page.ts`, `account-services.menu.page.ts`, `AccountSelect`
- Data: `test-data/open-account.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/3-open-account.spec.ts --project=chromium`
- [ ] Each test uses `ensureParabankSession` (isolated login)