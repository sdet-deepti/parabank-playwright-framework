# Bill Pay requirements - ParaBank

Specification for **Bill Pay** (`billpay.htm`). Status: **automated** in `tests/parabank/6-bill-pay.spec.ts` (**22** tests: BP_001–BP_022, serial, one shared session).

Module index: [specs/README.md](../README.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/6-bill-pay.spec.ts` |
| Payee builder / messages | `test-data/bill-pay.data.ts` (`buildValidPayee()`) |
| Session | `ensureParabankSessionWithRetry` in `beforeAll` |
| Page | `src/pages/parabank/bill-pay.page.ts` |

Default payee account number **12345678** (32-bit int; longer values HTTP 400). Successful payment amount **$1** per suite run.

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-BP-001 | Navigate to Bill Pay | Must | BP_001 |
| REQ-BP-002 | Heading and payee section visible | Must | BP_002 |
| REQ-BP-003 | All payee and amount fields present | Must | BP_003 |
| REQ-BP-004 | Valid payee data can be entered | Must | BP_004 |
| REQ-BP-005 | From Account can be selected | Must | BP_005 |
| REQ-BP-006 | Valid payment submits successfully | Must | BP_006 |
| REQ-BP-007 | Bill Payment Complete confirmation | Must | BP_007 |
| REQ-BP-008 | Confirmation shows payee name | Must | BP_008 |
| REQ-BP-009 | Confirmation shows amount | Must | BP_009 |
| REQ-BP-010 | Payment appears in account activity when balance changes | Must | BP_010 |
| REQ-BP-011 | Payee name required | Must | BP_011 |
| REQ-BP-012 | Address required | Must | BP_012 |
| REQ-BP-013 | City required | Must | BP_013 |
| REQ-BP-014 | State required | Must | BP_014 |
| REQ-BP-015 | Zip required | Must | BP_015 |
| REQ-BP-016 | Phone required | Must | BP_016 |
| REQ-BP-017 | Account number required | Must | BP_017 |
| REQ-BP-018 | Verify account must match account number | Must | BP_018 |
| REQ-BP-019 | Amount cannot be empty | Must | BP_019 |
| REQ-BP-020 | Zero and negative amounts must be rejected | Should | BP_020 |
| REQ-BP-021 | Amount above available balance must be rejected | Should | BP_021 |
| REQ-BP-022 | Non-numeric amount rejected | Must | BP_022 |

## Validation messages (automation)

From `billPayData.errors`: payee name, address, city, state, zip, phone, account, accounts mismatch, amount empty, amount invalid (see `test-data/bill-pay.data.ts`).

Success heading: `Bill Payment Complete`. Message pattern: `Bill Payment to <name> in the amount of $<amount> from account <id> was successful.`

## Defects

| ID | Behaviour |
|----|-----------|
| DEFECT-BP-01 | Zero, negative, or excess amounts should reject; if accepted, `defect` annotation and confirmation amount asserted (BP_020, BP_021). |
| DEFECT-BP-02 | Confirmation shown but no activity row and balance unchanged (BP_010 branches with `defect` annotation). |

Excess amount: `floor(available) + 1` on lowest-balance account.

## Traceability

REQ-BP-* maps to BP_* titles. **Verify:** `npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium`
