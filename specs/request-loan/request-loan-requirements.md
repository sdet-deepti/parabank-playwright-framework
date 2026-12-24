# Request Loan requirements - ParaBank

Specification for **Request Loan** (`requestloan.htm`). Status: **automated** in `tests/parabank/8-request-loan.spec.ts` (RL_001 to RL_018).

**Execution status (2026-12-18):** RL_001 to RL_005 (form checks) pass. RL_006 to RL_018 depend on the ParaBank loan provider. On 2026-12-18 the provider answered every request with HTTP 500 or, after 30 s, with `error.timeout` (the page then shows "Denied" with no message), for the saved customer and for a freshly registered one. Those tests therefore have **not** been confirmed by a passing run; their expected results come from the page script (`requestloan.htm` JavaScript) and from earlier probes while the provider was responding. Re-run the spec when the provider is healthy and correct this document if the live behaviour differs.

Module index: [specs/README.md](../README.md). Related specs: [login-requirements.md](../login/login-requirements.md), [accounts-overview-requirements.md](../accounts-overview/accounts-overview-requirements.md), [transfer-funds-requirements.md](../transfer-funds/transfer-funds-requirements.md), [bill-pay-requirements.md](../bill-pay/bill-pay-requirements.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/8-request-loan.spec.ts` (serial, one shared session) |
| Module test data | `test-data/request-loan.data.ts` |
| Session / login | `ensureParabankSessionWithRetry(page)` in `beforeAll` |
| E2E reference | `tests/parabank/parabank-e2e.spec.ts` step 5 (values from `parabank-e2e.data.ts` `requestLoan`) |
| Request Loan page | `src/pages/parabank/request-loan.page.ts` (`applyForLoan`, `waitForOutcome`, `deniedMessage`, `errorMessage`, ...) |
| Accounts and balances | `AccountPage.loadAccounts()` |
| From-account dropdown | `AccountSelect` (`#fromAccountId`) |

The source account is always the **richest** account on Accounts Overview (the down payment must be covered). Tests use small amounts (loan `500`, down payment `10`) and balance-relative amounts, never fixed huge down payments.

## Requirements

| ID | Requirement | Priority | Automated test |
|----|-------------|----------|----------------|
| REQ-RL-001 | A signed-in customer can open Request Loan from Account Services | Must | RL_001 |
| REQ-RL-002 | Request Loan shows the heading `Apply for a Loan` and the form fields | Must | RL_002 |
| REQ-RL-003 | The Loan Amount field accepts input | Must | RL_003 |
| REQ-RL-004 | The Down Payment field accepts input | Must | RL_004 |
| REQ-RL-005 | The From Account dropdown lists the customer's accounts | Must | RL_005 |
| REQ-RL-006 | A complete application is processed and shows `Loan Request Processed` | Must | RL_006 |
| REQ-RL-007 | A funded application is approved (status `Approved`, congratulation text) | Must | RL_007 |
| REQ-RL-008 | Approved result shows provider, date, new account link; the new account exists and the source paid the down payment | Must | RL_008 |
| REQ-RL-009 | A down payment above the source balance is denied with the down payment message | Must | RL_009 |
| REQ-RL-010 | A loan far above the available funds is denied with the available funds message | Should | RL_010 |
| REQ-RL-011 | A missing loan amount shows the internal error page | Should | RL_011 |
| REQ-RL-012 | A missing down payment shows the internal error page | Should | RL_012 |
| REQ-RL-013 | A non-numeric loan amount shows the internal error page | Should | RL_013 |
| REQ-RL-014 | A non-numeric down payment shows the internal error page | Should | RL_014 |
| REQ-RL-015 | A zero loan amount shows the internal error page | Should | RL_015 |
| REQ-RL-016 | A negative loan amount is denied | Should | RL_016 |
| REQ-RL-017 | A negative down payment is not approved (spec); ParaBank approves it (DEFECT-RL-01) | Should | RL_017 |
| REQ-RL-018 | A source account cannot be left unselected | Should | RL_018 |

## Observed behaviour and page rules

| Item | Behaviour |
|------|-----------|
| Form | `#amount` (loan), `#downPayment`, `#fromAccountId` (options are account numbers, no empty option), **Apply Now**. The inputs have no `type` attribute (default text). |
| Submit | `POST services_proxy/bank/requestLoan`. On HTTP 200 the page hides the form and shows `#requestLoanResult` (**Loan Request Processed**: provider, date `MM-DD-YYYY`, **Status** `Approved` or `Denied`). On any HTTP error it shows `#requestLoanError` (**Error!** / `An internal error has occurred and has been logged.`). |
| Denied messages | `error.insufficient.funds.for.down.payment` → `You do not have sufficient funds for the given down payment.`; `error.insufficient.funds` → `We cannot grant a loan in that amount with your available funds.`; `error.insufficient.funds.and.down.payment` → `We cannot grant a loan in that amount with your available funds and down payment.`; `error.insufficient.down.payment` → `We cannot grant a loan in that amount with the given down payment.` Any other denial (for example `error.timeout`) shows no message. |
| Approved | `#loanRequestApproved`: `Congratulations, your loan has been approved.` and a link to the new account (`activity.htm?id=<new id>`). |
| Empty or non-numeric amounts | HTTP 500, so the internal error panel is shown. There is no field-level validation. |
| Loan provider outage | HTTP 500 for every request, or a 30 s `error.timeout`. The suite's `waitForOutcome` waits up to 40 s. |

`#requestLoanResult` and `#requestLoanError` both exist in the DOM at all times, one hidden. `waitForOutcome()` waits for whichever is visible. The panel text is scoped to the visible panel after each fresh navigation.

## Test cases

Preconditions for all: `ensureParabankSessionWithRetry` (signed in). Each test opens Request Loan freshly through the menu.

| ID | Steps | Expected result | Status |
|----|-------|-----------------|--------|
| RL_001 | Click **Request Loan** | URL `/requestloan\.htm/`; `#amount`, `#downPayment`, `#fromAccountId`, **Apply Now** visible | Passed |
| RL_002 | Read heading and form text | Heading `Apply for a Loan`; form text contains `Loan Amount`, `Down Payment`, `From account #`; fields and button visible | Passed |
| RL_003 | Enter `500` in Loan Amount | Field is a text input and keeps the value | Passed |
| RL_004 | Enter `10` in Down Payment | Field is a text input and keeps the value | Passed |
| RL_005 | Compare dropdown with Accounts Overview; select the last account | Options equal the overview account ids; last account becomes the value | Passed |
| RL_006 | Submit loan `500`, down payment `10` from the richest account | Outcome `processed`; URL `requestloan.htm`; heading `Loan Request Processed`; form heading hidden (one approved submission shared with RL_007 and RL_008) | Not confirmed (provider outage) |
| RL_007 | Read the RL_006 result | Status `Approved`; approved panel visible with the congratulation text; denied panel hidden | Not confirmed |
| RL_008 | Read the RL_006 result, then Accounts Overview | Provider not empty; date matches `MM-DD-YYYY`; new account link is numeric with `activity.htm?id=<id>`; the new account is on the overview with balance loan + down payment; the source balance fell by the down payment | Not confirmed |
| RL_009 | Down payment = `floor(available) + 1000` from the richest account, loan `500` | Outcome `processed`; Status `Denied`; denied message `You do not have sufficient funds for the given down payment.`; approved panel hidden | Not confirmed |
| RL_010 | Loan `99999999`, down payment `10` | Denied with `We cannot grant a loan in that amount with your available funds.` | Not confirmed |
| RL_011 | Empty loan amount, down payment `10` | Outcome `error`; heading `Error!`; text `An internal error has occurred and has been logged.`; result panel hidden (`@negative`) | Not confirmed |
| RL_012 | Loan `500`, empty down payment | Same as RL_011 | Not confirmed |
| RL_013 | Loan `xyz`, down payment `10` | Same as RL_011 | Not confirmed |
| RL_014 | Loan `500`, down payment `xyz` | Same as RL_011 | Not confirmed |
| RL_015 | Loan `0`, down payment `10` | Same as RL_011 | Not confirmed |
| RL_016 | Loan `-50`, down payment `10` | Denied with the available funds message | Not confirmed |
| RL_017 | Loan `500`, down payment `-10` | Not approved: outcome `error`, or status `Denied`. If ParaBank approves it, the test records DEFECT-RL-01 and passes with the annotation | Not confirmed |
| RL_018 | Open the form | The dropdown has no empty option and its value is not empty | Not confirmed (runs after the first failure in a serial file) |

## Mismatches and defects

| ID | Related | Observation |
|----|---------|-------------|
| DEFECT-RL-01 | RL_017 | A negative down payment can be approved by ParaBank (it opens an account and moves money). The test accepts an approval only with a `defect` annotation. |
| RL-MIS-001 | RL_007, RL_009 | The earlier statement that the insufficient funds text was never visible was caused by reading hidden DOM text and by a stale panel. The text is set by the page script for `error.insufficient.funds.for.down.payment`; the test asserts it on the visible denied panel. |
| RL-MIS-002 | RL_011 to RL_015 | There is no "required" or "invalid number" message. The only reaction is the internal error panel. |
| RL-LIMIT-001 | RL_006 to RL_018 | Provider outage (HTTP 500 or 30 s `error.timeout`) makes all submit-dependent tests fail with a clear message; they are not a test defect. Because the file is serial, the first failure skips the rest. |

## Traceability

| Requirement | Test | Status |
|-------------|------|--------|
| REQ-RL-001 | RL_001 | Automated, passed |
| REQ-RL-002 | RL_002 | Automated, passed |
| REQ-RL-003 | RL_003 | Automated, passed |
| REQ-RL-004 | RL_004 | Automated, passed |
| REQ-RL-005 | RL_005 | Automated, passed |
| REQ-RL-006 | RL_006 | Automated, not confirmed (provider outage) |
| REQ-RL-007 | RL_007 | Automated, not confirmed |
| REQ-RL-008 | RL_008 | Automated, not confirmed |
| REQ-RL-009 | RL_009 | Automated, not confirmed |
| REQ-RL-010 | RL_010 | Automated, not confirmed |
| REQ-RL-011 | RL_011 | Automated, not confirmed |
| REQ-RL-012 | RL_012 | Automated, not confirmed |
| REQ-RL-013 | RL_013 | Automated, not confirmed |
| REQ-RL-014 | RL_014 | Automated, not confirmed |
| REQ-RL-015 | RL_015 | Automated, not confirmed |
| REQ-RL-016 | RL_016 | Automated, not confirmed |
| REQ-RL-017 | RL_017 | Automated, not confirmed (DEFECT-RL-01) |
| REQ-RL-018 | RL_018 | Automated, not confirmed |
