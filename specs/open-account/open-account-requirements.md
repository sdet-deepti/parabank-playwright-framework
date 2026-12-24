# Open New Account requirements - ParaBank

Specification for **Open New Account** (`openaccount.htm`). Status: **automated** in `tests/parabank/3-open-account.spec.ts` (**10** tests: ONA_001–ONA_010).

Module index: [specs/README.md](../README.md). Related: [accounts-overview-requirements.md](../accounts-overview/accounts-overview-requirements.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/3-open-account.spec.ts` |
| Constants / messages | `test-data/open-account.data.ts` |
| Session | `ensureParabankSession(page)` in `beforeEach` |
| Page | `src/pages/parabank/open-new-account.page.ts` |
| Fund-source eligibility | Accounts with available ≥ **$100** (`minimumOpeningDeposit`) |

New accounts debit the **$100** minimum opening deposit from the selected fund-source account.

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-ONA-001 | Signed-in customer can open Open New Account from Account Services | Must | ONA_001 |
| REQ-ONA-002 | Account type offers CHECKING and SAVINGS (default CHECKING) | Must | ONA_002 |
| REQ-ONA-003 | Customer can open a CHECKING account funded from an existing account | Must | ONA_003 |
| REQ-ONA-004 | Customer can open a SAVINGS account funded from an existing account | Must | ONA_004 |
| REQ-ONA-005 | Customer can pick a non-default fund-source account | Must | ONA_005 |
| REQ-ONA-006 | Success shows heading and confirmation message | Must | ONA_006 |
| REQ-ONA-007 | Success shows the new account number and activity link | Must | ONA_007 |
| REQ-ONA-008 | New account appears on Accounts Overview | Must | ONA_008 |
| REQ-ONA-009 | Submit with default account type still succeeds (type not cleared) | Should | ONA_009 |
| REQ-ONA-010 | When fund-source accounts cannot load, internal error is shown and form is unavailable | Must | ONA_010 |

## Observed behaviour

| Item | Behaviour |
|------|-----------|
| Success heading | `Account Opened!` |
| Success message | `Congratulations, your account is now open.` |
| New account line | `Your new account number:` plus link `activity.htm?id=<id>` |
| Minimum deposit copy | `$100.00` transfer from an existing account (see `minimumDepositCopy` in test data) |
| ONA_010 | Route abort on `services_proxy/bank/customers/*/accounts` → `An internal error has occurred and has been logged.`; no fund-source options |

## Defects / mismatches

| ID | Notes |
|----|--------|
| ONA-MIS-001 | Spec text may imply clearing account type; ParaBank defaults to CHECKING and still opens (ONA_009 documents actual behaviour). |

## Traceability

REQ-ONA-* maps 1:1 to ONA_* test titles. **Verify:** `npx playwright test tests/parabank/3-open-account.spec.ts --project=chromium`