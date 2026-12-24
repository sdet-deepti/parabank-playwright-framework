# Login requirements - ParaBank

Specification for **Customer Login** (`index.htm`). Status: **automated** in `tests/parabank/parabank-login.spec.ts` (**11** tests: TC-LOG-01, 02, 04–10, 12, 13).

Module index: [specs/README.md](../README.md). Logout (formerly TC-LOG-03 / TC-LOG-11): [logout-requirements.md](../logout/logout-requirements.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/parabank-login.spec.ts` |
| Valid credentials | `test-data/parabank-registration.data.ts` |
| Negative inputs / messages | `test-data/parabank-login.data.ts` |
| Page | `src/pages/parabank/home.page.ts` |
| TC-LOG-02 session | `ensureParabankSession(page)` |

Login tests do not use `ensureParabankSession` in `beforeEach` except TC-LOG-02.

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-LOG-01 | Customer Login shows username, password, Log In, Register, Forgot login | Must | TC-LOG-01 |
| REQ-LOG-02 | Valid credentials open Accounts Overview | Must | TC-LOG-02 |
| REQ-LOG-04 | Empty username and/or password shows required-fields message | Must | TC-LOG-04, 05, 06 |
| REQ-LOG-05 | Invalid credentials are rejected with verification message (or documented internal error) | Must | TC-LOG-07, 08, 13 |
| REQ-LOG-09 | Register link opens registration | Must | TC-LOG-09 |
| REQ-LOG-10 | Forgot login info opens Customer Lookup | Must | TC-LOG-10 |
| REQ-LOG-12 | Enter key in password field submits login | Must | TC-LOG-12 |

## Test cases

| TC ID | Scenario | Expected |
|-------|----------|----------|
| TC-LOG-01 | Open login page | Register and Forgot links; password type; `/index.htm` |
| TC-LOG-02 | Valid login via session helper | `/overview.htm`; Customer Login hidden |
| TC-LOG-04–06 | Empty / partial fields + Log In | `Please enter a username and password.`; stay on login |
| TC-LOG-07–08 | Wrong password / unknown user | Rejected; `invalidCredentialsMessage` or `internalErrorMessage` (DEFECT-LOG-01) |
| TC-LOG-09 | Register link | `/register.htm`; register heading |
| TC-LOG-10 | Forgot login link | `/lookup.htm`; Customer Lookup heading |
| TC-LOG-12 | Enter submits valid login | `/overview.htm` |
| TC-LOG-13 | Username with surrounding spaces | Rejected (same as invalid login handling) |

## Defects

| ID | Notes |
|----|--------|
| DEFECT-LOG-01 | TC-LOG-07, 08, 13 may show internal error instead of invalid-credentials message; test allows either and annotates defect. |

## Traceability

**Verify:** `npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium`

## Locator reference

| Control | Locator |
|---------|---------|
| Username | `#loginPanel input[name="username"]` |
| Password | `#loginPanel input[name="password"]` |
| Log In | `getByRole('button', { name: 'Log In' })` |
| Error | `#rightPanel .error` |
| Customer Login heading | page object `customerLoginHeading` |