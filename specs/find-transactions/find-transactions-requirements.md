# Find Transactions requirements - ParaBank

Specification for **Find Transactions** (`findtrans.htm`). Status: **automated** in `tests/parabank/7-find-transactions.spec.ts` (**16** tests: FT_001–FT_016, serial, one shared session).

Module index: [specs/README.md](../README.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/7-find-transactions.spec.ts` |
| Constants | `test-data/find-transactions.data.ts` |
| Session | `ensureParabankSessionWithRetry` in `beforeAll` |
| Page | `src/pages/parabank/find-transactions.page.ts` |
| Activity / seed | `ActivityPage`; optional **$1** bill pay to seed rows (`seedPaymentAmount`) |

`beforeAll` builds an **activity snapshot** (account id + transactions). Activity waits for the transactions API before reading row count.

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-FT-001 | Navigate to Find Transactions; search controls visible | Must | FT_001 |
| REQ-FT-002 | Heading `Find Transactions` | Must | FT_002 |
| REQ-FT-003 | Account dropdown matches Accounts Overview ids | Must | FT_003 |
| REQ-FT-004 | Search by transaction ID returns matching row | Must | FT_004 |
| REQ-FT-005 | Search by date returns rows on that date | Must | FT_005 |
| REQ-FT-006 | Search by date range (same day) returns rows | Must | FT_006 |
| REQ-FT-007 | Search by amount returns matching debit | Must | FT_007 |
| REQ-FT-008 | Result link opens transaction detail page | Must | FT_008 |
| REQ-FT-009 | Result ids belong to selected account activity | Must | FT_009 |
| REQ-FT-010 | Invalid / empty / unknown transaction ID handled | Must | FT_010 |
| REQ-FT-011 | Date with no transactions returns zero rows | Must | FT_011 |
| REQ-FT-012 | Reversed date range returns zero rows (no validation error) | Should | FT_012 |
| REQ-FT-013 | Amount with no match returns zero rows | Must | FT_013 |
| REQ-FT-014 | Account dropdown has no empty option; first account used by default | Should | FT_014 |
| REQ-FT-015 | Invalid or empty amount shows validation error | Must | FT_015 |
| REQ-FT-016 | Empty transaction date shows invalid date format | Must | FT_016 |

## Validation errors

| Message | Cases |
|---------|--------|
| `Invalid transaction ID` | Empty or non-numeric id (FT_010) |
| `Invalid amount` | Non-numeric or empty amount (FT_015) |
| `Invalid date format` | Empty date (FT_016) |

Results heading: `Transaction Results`. Detail heading: `Transaction Details`.

## Mismatches

| ID | Notes |
|----|--------|
| FT-MIS-002 | Cannot leave account unselected; FT_014 documents default-first behaviour. |

FT_007 skips if the primary activity row has no debit amount to search by.

## Traceability

REQ-FT-* maps to FT_* titles. **Verify:** `npx playwright test tests/parabank/7-find-transactions.spec.ts --project=chromium`
