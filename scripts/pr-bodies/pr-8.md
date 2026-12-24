## Summary
Automates **Bill Pay**: payee fields, amount validation, confirmation, and activity (`BP_001`–`BP_022`). Covers `DEFECT-BP-01` and `DEFECT-BP-02` per requirements.

## Jira
https://jira-mcp-test.atlassian.net/browse/KAN-8

## Scope
- Requirements: `specs/bill-pay/bill-pay-requirements.md`
- Tests: `tests/parabank/6-bill-pay.spec.ts`
- POM: `bill-pay.page.ts`
- Data: `test-data/bill-pay.data.ts`

## Test plan
- [ ] `npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium`