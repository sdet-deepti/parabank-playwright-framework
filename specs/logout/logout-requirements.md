# Logout requirements - ParaBank

Specification for **Logout** (Account Services **Log Out** → Customer Login). Status: **automated** in `tests/parabank/9-logout.spec.ts` (13 test runs: LO_001 to LO_011, where LO_011 runs once per protected page). Behaviour verified in Chromium against the public site on **2026-12-17** and **2026-12-18**.

Module index: [specs/README.md](../README.md). Related spec: [login-requirements.md](../login/login-requirements.md). The former login cases TC-LOG-03 and TC-LOG-11 were removed from the login module because they duplicated LO_002 and LO_005 (resolves LO-MIS-002).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/9-logout.spec.ts` |
| Module test data | `test-data/logout.data.ts` (`loginUrlPattern`, `loggedOutPanelError` taken from `parabank-login.data.ts` `internalErrorMessage`, `protectedPages`) |
| Session / login | `ensureParabankSession(page)` in `beforeEach`. No dependency on any other spec. |
| Saved credentials | `test-data/parabank-registration.data.ts` (LO_009 signs in again with them) |
| Customer Login assertions | `HomePage.verifyLoginPageDisplayed`, `customerLoginHeading`, `errorMessage` |
| Log Out action | `AccountServicesMenuPage.logOutLink`, `clickLogOut` |
| Accounts Overview check | `AccountPage.verifyAccountsOverviewDisplayed` |

Tests change no account data, so this file is safe to run in parallel with others (each test uses its own browser context and session).

## Requirements

| ID | Requirement | Priority | Automated test |
|----|-------------|----------|----------------|
| REQ-LO-001 | A signed-in customer sees **Log Out** in Account Services | Must | LO_001 |
| REQ-LO-002 | **Log Out** opens the login entry page (`index.htm`) | Must | LO_002 |
| REQ-LO-003 | After logout the Customer Login form (username, password, **Log In**) is shown | Must | LO_003 |
| REQ-LO-004 | After logout **Log Out** is not shown | Must | LO_004 |
| REQ-LO-005 | After logout, opening Accounts Overview does not show the account service content | Must | LO_005 |
| REQ-LO-006 | After logout, opening Transfer Funds does not show the service | Must | LO_006 |
| REQ-LO-007 | After logout, opening Bill Pay does not show the service | Must | LO_007 |
| REQ-LO-008 | After logout, the session is invalid even if the browser Back button shows the cached page | Must | LO_008 |
| REQ-LO-009 | After logout the customer can sign in again | Must | LO_009 |
| REQ-LO-010 | Opening `logout.htm` while logged out lands on Customer Login | Should | LO_010 |
| REQ-LO-011 | After logout, opening Open New Account, Find Transactions, and Request Loan does not show the service | Should | LO_011 (three runs) |

## Observed application behaviour

| Action | Result |
|--------|--------|
| Click **Log Out** | Lands on `index.htm` (a `?ConnType=JDBC` query string may be appended). Customer Login heading, username, password and **Log In** are visible; **Log Out** is gone. |
| Open a protected URL while logged out | The URL stays as requested. The login form is shown, the service heading is absent, and `#rightPanel .error` shows `An internal error has occurred and has been logged.` (DEFECT-LOG-02: no redirect to the login page). |
| Browser Back after logout | One Back step shows the cached `overview.htm` page. This is only a browser cache: `page.reload()` shows Customer Login, proving the server session is gone. A new test therefore reloads before asserting (LO-MIS-001). |
| `logout.htm` while logged out | Customer Login on `index.htm`. |

## Test cases

All cases: preconditions `ensureParabankSession` (signed in on `overview.htm`); test data is the saved customer unless stated.

| ID | Steps | Expected result |
|----|-------|-----------------|
| LO_001 | Check the page after sign in | URL is `overview.htm`; **Log Out** visible; Customer Login heading hidden |
| LO_002 (`@smoke`) | Click **Log Out** | URL matches `/index\.htm/` |
| LO_003 (`@smoke`) | Click **Log Out** | `verifyLoginPageDisplayed`: heading, username, password, **Log In** visible |
| LO_004 | Click **Log Out** | Login page shown; **Log Out** link count is 0 |
| LO_005 (`@smoke`) | Log out, `goto('overview.htm')` | Login form shown; no Accounts Overview heading; no **Log Out**; URL stays `overview.htm`; error text equals the internal error message |
| LO_006 | Log out, `goto('transfer.htm')` | Same checks with the Transfer Funds heading (no error text asserted) |
| LO_007 | Log out, `goto('billpay.htm')` | Same checks with the Bill Payment Service heading |
| LO_008 | Open `overview.htm`, log out, Back, reload | After Back the URL is `overview.htm`; after reload Customer Login is shown, the Accounts Overview heading and **Log Out** are absent |
| LO_009 | Log out, sign in with the saved credentials | Accounts Overview shown; **Log Out** visible |
| LO_010 | Log out, `goto('logout.htm')` | Customer Login shown; URL matches `/index\.htm/`; no **Log Out** |
| LO_011 | Log out, `goto` each of `openaccount.htm`, `findtrans.htm`, `requestloan.htm` | Same blocked checks per page (heading absent, login form shown) |

## Mismatches and limitations

| ID | Related | Observation |
|----|---------|-------------|
| LO-MIS-001 | LO_008 | Back after logout shows the cached signed-in page. The test proves invalidation with a reload, not with the Back step. |
| LO-MIS-002 | Login module | Resolved: TC-LOG-03 and TC-LOG-11 were removed from `parabank-login.spec.ts`; logout is owned by this module. |
| DEFECT-LOG-02 | LO_005 to LO_007, LO_011 | Logged-out access to protected pages shows an internal error instead of redirecting to the login page. Tests assert the current behaviour (login form shown, service absent); only LO_005 also asserts the error text. |
| LO-NOTE-001 | All | A signed-in page can occasionally show the internal error banner (transient site error). The tests use headings and **Log Out** visibility, not the banner, to decide signed-in state. |

## Traceability

| Requirement | Test | Status |
|-------------|------|--------|
| REQ-LO-001 | LO_001 | Automated |
| REQ-LO-002 | LO_002 | Automated |
| REQ-LO-003 | LO_003 | Automated |
| REQ-LO-004 | LO_004 | Automated |
| REQ-LO-005 | LO_005 | Automated |
| REQ-LO-006 | LO_006 | Automated |
| REQ-LO-007 | LO_007 | Automated |
| REQ-LO-008 | LO_008 | Automated |
| REQ-LO-009 | LO_009 | Automated |
| REQ-LO-010 | LO_010 | Automated |
| REQ-LO-011 | LO_011 | Automated |
