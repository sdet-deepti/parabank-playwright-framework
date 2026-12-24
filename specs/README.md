# Module requirements (`specs/`)

Traceability: **REQ** in these docs → **TC_*** in test titles → Playwright specs in `tests/parabank/`.

**Build flow diagram:** [docs/how-it-works.md](../docs/how-it-works.md). **Journeys / sessions:** [docs/workflow.md](../docs/workflow.md). **Setup / runs:** [README.md](../README.md).

| Module | Requirements | Spec |
|--------|--------------|------|
| Login | [login/login-requirements.md](login/login-requirements.md) | `parabank-login.spec.ts` |
| Registration | [registration/registration-requirements.md](registration/registration-requirements.md) | `1-register.spec.ts` |
| Open New Account | [open-account/open-account-requirements.md](open-account/open-account-requirements.md) | `3-open-account.spec.ts` |
| Accounts Overview | [accounts-overview/accounts-overview-requirements.md](accounts-overview/accounts-overview-requirements.md) | `4-accounts-overview.spec.ts` |
| Transfer Funds | [transfer-funds/transfer-funds-requirements.md](transfer-funds/transfer-funds-requirements.md) | `5-transfer-funds.spec.ts` |
| Bill Pay | [bill-pay/bill-pay-requirements.md](bill-pay/bill-pay-requirements.md) | `6-bill-pay.spec.ts` |
| Find Transactions | [find-transactions/find-transactions-requirements.md](find-transactions/find-transactions-requirements.md) | `7-find-transactions.spec.ts` |
| Request Loan | [request-loan/request-loan-requirements.md](request-loan/request-loan-requirements.md) | `8-request-loan.spec.ts` |
| Logout | [logout/logout-requirements.md](logout/logout-requirements.md) | `9-logout.spec.ts` |
| E2E | [workflow.md](../docs/workflow.md) § J8 | `parabank-e2e.spec.ts` |