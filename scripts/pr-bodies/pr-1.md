## Summary
Automates the **Registration** module: validation and successful sign-up flows with IDs `REG_001`–`REG_017`. Positive paths use `buildNewUser()` for unique usernames on the shared demo site.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-2

## Scope
- Requirements: `specs/registration/registration-requirements.md`
- Tests: `tests/parabank/1-register.spec.ts`
- POM: `register.page.ts`
- Data: `test-data/parabank-register-new-user.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/1-register.spec.ts --project=chromium`
- [ ] Confirm REG_* IDs in test titles match requirements traceability table