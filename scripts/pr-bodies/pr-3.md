## Summary
Automates the **Login** module: customer login, navigation, and invalid credential handling. Test titles use `TC-LOG-01` through `TC-LOG-13`.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-3

## Scope
- Requirements: `specs/login/login-requirements.md`
- Tests: `tests/parabank/parabank-login.spec.ts`
- Data: `test-data/parabank-login.data.ts`
- Uses `HomePage` and saved user data from framework (**KAN-11**)

## Test plan
- [ ] `npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium`
- [ ] Documented defects `DEFECT-LOG-01` / `DEFECT-LOG-02` referenced where applicable in specs