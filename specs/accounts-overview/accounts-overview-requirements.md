# Accounts Overview requirements - ParaBank

Specification for **Accounts Overview** (`overview.htm`) and **Account Activity** (`activity.htm`). Status: **automated** in `tests/parabank/4-accounts-overview.spec.ts` (**10** run, **1** skipped: AO_011).

Module index: [specs/README.md](../README.md). Related: [open-account-requirements.md](../open-account/open-account-requirements.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/4-accounts-overview.spec.ts` |
| Labels / patterns | `test-data/accounts-overview.data.ts` |
| Session | `ensureParabankSession(page)` in `beforeEach` |
| Overview | `src/pages/parabank/account.page.ts` |
| Activity | `src/pages/parabank/activity.page.ts` |

AO_008 opens a new account inside the spec (does not depend on the open-account module spec).

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-AO-001 | Customer can reach Accounts Overview from Account Services | Must | AO_001 |
| REQ-AO-002 | Overview shows heading and column headers | Must | AO_002 |
| REQ-AO-003 | Account column lists numeric ids linked to activity | Must | AO_003 |
| REQ-AO-004 | Account type is shown on the activity page (not on overview grid) | Must | AO_004 |
| REQ-AO-005 | Balance and available amount use USD currency format | Must | AO_005 |
| REQ-AO-006 | Total row sums balances; footnote explains holds | Must | AO_006 |
| REQ-AO-007 | Clicking an account opens activity with matching id | Must | AO_007 |
| REQ-AO-008 | Newly opened account appears on overview | Must | AO_008 |
| REQ-AO-009 | Activity balances match overview row; activity section visible | Must | AO_009 |
| REQ-AO-010 | After login, overview is shown (not Customer Login) | Must | AO_010 |
| REQ-AO-011 | Empty-account / zero-account behaviour | Should | AO_011 (skipped) |

## Observed behaviour

| Item | Behaviour |
|------|-----------|
| Heading | `Accounts Overview` |
| Columns | `Account`, `Balance*`, `Available Amount` |
| Total row | Label `Total`; available cell empty on total row |
| Footnote | `*Balance includes deposits that may be subject to holds` |
| Account types | `CHECKING`, `SAVINGS` on activity only |
| No transactions | `No transactions found.` on activity until API returns |

## Mismatches

| ID | Notes |
|----|--------|
| AO-MIS-001 | Account type is not a column on overview (AO_004 reads activity). |
| AO-MIS-004 | AO_010 aligns with login landing on overview (`TC-LOG-02`). |
| AO-011 | No reproducible zero-account state for the saved customer; test skipped. |

## Traceability

REQ-AO-* maps to AO_* titles. **Verify:** `npx playwright test tests/parabank/4-accounts-overview.spec.ts --project=chromium`
