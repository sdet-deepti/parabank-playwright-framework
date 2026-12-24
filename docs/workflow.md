# Workflow, journeys, and POM

ParaBank automation: **spec-driven** requirements in [`specs/`](../specs/) → page objects in `src/pages/` → Playwright specs in `tests/parabank/`. Agent build loop (Planner / Generator / Healer): [how-it-works.md](./how-it-works.md).

Test credentials in `test-data/` are demo values. This document refers to them by field name only.

**Run commands and MCP:** [README.md](../README.md).

## 1. Journeys at a glance

Journey IDs (J1–J15) are **legacy exploration labels** used in this table. Each row links requirements → spec file.

| Journey | Entry / URL | Requirements | Spec |
|---------|-------------|--------------|------|
| J1, login | `index.htm` | [login-requirements.md](../specs/login/login-requirements.md) | `parabank-login.spec.ts` |
| J5–J7, registration | `register.htm` | [registration-requirements.md](../specs/registration/registration-requirements.md) | `1-register.spec.ts` |
| J10, open account | `openaccount.htm` | [open-account-requirements.md](../specs/open-account/open-account-requirements.md) | `3-open-account.spec.ts` |
| J11, overview | `overview.htm` / `activity.htm` | [accounts-overview-requirements.md](../specs/accounts-overview/accounts-overview-requirements.md) | `4-accounts-overview.spec.ts` |
| J12, transfer | `transfer.htm` | [transfer-funds-requirements.md](../specs/transfer-funds/transfer-funds-requirements.md) | `5-transfer-funds.spec.ts` |
| J13, bill pay | `billpay.htm` | [bill-pay-requirements.md](../specs/bill-pay/bill-pay-requirements.md) | `6-bill-pay.spec.ts` |
| J14, find transactions | `findtrans.htm` | [find-transactions-requirements.md](../specs/find-transactions/find-transactions-requirements.md) | `7-find-transactions.spec.ts` |
| J15, request loan | `requestloan.htm` | [request-loan-requirements.md](../specs/request-loan/request-loan-requirements.md) | `8-request-loan.spec.ts` |
| J9, logout | Account Services **Log Out** | [logout-requirements.md](../specs/logout/logout-requirements.md) | `9-logout.spec.ts` |
| J8, account services E2E | menu flow (one session) | this doc § J8 | `parabank-e2e.spec.ts` |

Base URL: `https://parabank.parasoft.com/parabank/` (trailing slash). Config: `playwright.config.ts` (`workers: 1`).

## 2. Session helpers

Each **module** signs in on its own. Only specs **5–8** and **E2E** reuse a single login within a file.

| Helper | Where | What it does |
|--------|-------|----------------|
| `ensureParabankSession` | Most specs | Log in (or register once if the shared DB lost the user), land on Accounts Overview. |
| `ensureParabankSessionWithRetry` | Specs `5`–`8` `beforeAll` | Same as above, up to 3 tries when the public site flakes. |

Code: `src/utils/parabank-session.ts`, `src/utils/registration-state.ts`. Do not add extra specs that log in outside these patterns.

## 3. Per-spec session pattern

| Spec file | Login |
|-----------|--------|
| `parabank-login.spec.ts` | Login is what you are testing (no session helper in `beforeEach`). |
| `1-register.spec.ts` | Start on register; each test is its own flow. |
| `3-open-account.spec.ts`, `4-accounts-overview.spec.ts` | `ensureParabankSession` before **each** test. |
| `5-transfer-funds.spec.ts` … `8-request-loan.spec.ts` | **Serial:** one `beforeAll` login, one tab, shared balance state. |
| `9-logout.spec.ts` | `ensureParabankSession` before **each** test (then log out in the test). |
| `parabank-e2e.spec.ts` | **One** `ensureParabankSession`, then the full menu path. |

## 4. J8 – E2E account services

One login, one browser context, sequential menu navigation:

```mermaid
flowchart TD
  A[ensureParabankSession] --> B[Open New Account: SAVINGS from richest funded account]
  B --> C[Read new account number]
  C --> D[Transfer Funds: index 0 → 1, configured amount]
  D --> E[Bill Pay: valid payee from test data]
  E --> F[Request Loan: denied - down payment vs balance]
  F --> G[Log Out → Customer Login]
```

Data: `test-data/parabank-e2e.data.ts` (amounts and payee shape; accounts come from the live customer).

## 5. Page objects

| Page class | Role |
|------------|------|
| `BasePage` | Constructor + `navigateTo` only |
| `HomePage` | Customer Login, register / forgot links |
| `RegisterPage` | Registration form |
| `AccountServicesMenuPage` | Account Services links, **Log Out** |
| `AccountPage` | Accounts Overview, `loadAccounts()`, activity navigation |
| `OpenNewAccountPage` | Open New Account |
| `TransferFundsPage` | Transfer Funds |
| `BillPayPage` | Bill Pay |
| `FindTransactionsPage` | Find Transactions |
| `RequestLoanPage` | Request Loan, `waitForOutcome()` |
| `ActivityPage` | Account activity rows (waits for transactions API) |
| `AccountSelect` (component) | Account `<select>`; asserts option exists before select |

Locators and UI actions only in page classes; `expect` assertions stay in specs unless wrapped as explicit verification helpers already in the POM.

## 6. Test data (by spec)

| File | Purpose | Primary spec(s) |
|------|---------|-----------------|
| `parabank-registration.data.ts` | Saved customer username/password | Session helper (never overwritten) |
| `parabank-login.data.ts` | Negative login cases | `parabank-login.spec.ts` |
| `parabank-register-new-user.data.ts` | `buildNewUser()`, validation messages | `1-register.spec.ts` |
| `open-account.data.ts` | Messages, minimum deposit | `3-open-account.spec.ts` |
| `accounts-overview.data.ts` | Labels, currency pattern | `4-accounts-overview.spec.ts` |
| `transfer-funds.data.ts` | Amounts, `excessiveMargin`, messages | `5-transfer-funds.spec.ts`, E2E |
| `bill-pay.data.ts` | `buildValidPayee()`, BP_022 amount | `6-bill-pay.spec.ts`, E2E |
| `find-transactions.data.ts` | Invalid inputs, optional seed | `7-find-transactions.spec.ts` |
| `request-loan.data.ts` | Loan values, denied copy | `8-request-loan.spec.ts`, E2E |
| `logout.data.ts` | Protected routes, logged-out error | `9-logout.spec.ts` |
| `parabank-e2e.data.ts` | E2E transfer, bill pay, loan fields | `parabank-e2e.spec.ts` |

Shared money helpers: `src/utils/money.ts` (`parseUsdAmount`, `formatUsd`).

## 7. Validation and defects (automation rules)

- ParaBank keeps validation text in hidden spans: use page-object `visibleErrors()` and `waitForOutcome()`; do not assert on hidden `.error` panels with `toHaveCount(0)`.
- Activity / find-transactions: wait for the transactions response before reading row counts.
- Documented defects (e.g. excess transfer/bill pay/loan accepted): assert visible error when rejected; if the site accepts, annotate `defect` and assert what was submitted (see [AGENTS.md](../AGENTS.md)).
- Excess-amount tests use `max(0, floor(available)) + 1`, not huge values.

## 8. Repository layout (automation)

See [repo-layout.md](./repo-layout.md) for the full tree. Core paths:

```text
specs/<module>/*-requirements.md
src/pages/parabank/*.page.ts
src/utils/parabank-session.ts
test-data/*.data.ts
tests/parabank/*.spec.ts
```

MCP: `.cursor/mcp.json`, `docs/mcp/`. Optional agent presets: `.github/chatmodes/`.