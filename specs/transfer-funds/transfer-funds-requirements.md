# Transfer Funds requirements - ParaBank

Specification for **Transfer Funds** (`transfer.htm`). Status: **automated** in `tests/parabank/5-transfer-funds.spec.ts` (**16** tests: TF_001–TF_016, serial, one shared session).

Module index: [specs/README.md](../README.md).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/5-transfer-funds.spec.ts` (`test.describe.configure({ mode: 'serial' })`) |
| Constants | `test-data/transfer-funds.data.ts` |
| Session | `ensureParabankSessionWithRetry` in `beforeAll` |
| Page | `src/pages/parabank/transfer-funds.page.ts` |
| Dropdowns | `AccountSelect` on `#fromAccountId`, `#toAccountId` |

Suite opens a second account when the customer has only one. Successful transfer amount defaults to **$1** (`validTransferAmount`). TF_006 runs once; TF_007–TF_010 reuse that snapshot.

## Requirements

| ID | Requirement | Priority | Test |
|----|-------------|----------|------|
| REQ-TF-001 | Navigate to Transfer Funds | Must | TF_001 |
| REQ-TF-002 | Page heading `Transfer Funds` | Must | TF_002 |
| REQ-TF-003 | Amount field is text input | Must | TF_003 |
| REQ-TF-004 | From Account lists overview account ids | Must | TF_004 |
| REQ-TF-005 | To Account options match From Account | Must | TF_005 |
| REQ-TF-006 | Valid transfer between two accounts succeeds | Must | TF_006 |
| REQ-TF-007 | Confirmation matches transfer message pattern | Must | TF_007 |
| REQ-TF-008 | Confirmation shows formatted amount | Must | TF_008 |
| REQ-TF-009 | Confirmation names source and destination account numbers | Must | TF_009 |
| REQ-TF-010 | Overview balances change by transfer amount | Must | TF_010 |
| REQ-TF-011 | Empty amount shows internal error | Must | TF_011 |
| REQ-TF-012 | Zero amount must be rejected | Should | TF_012 |
| REQ-TF-013 | Negative amount must be rejected | Should | TF_013 |
| REQ-TF-014 | Alphabetic amount shows internal error | Must | TF_014 |
| REQ-TF-015 | Amount above available balance must be rejected | Should | TF_015 |
| REQ-TF-016 | Same source and destination must be rejected | Should | TF_016 |

## Defects

| ID | Requirement | Automation |
|----|-------------|------------|
| DEFECT-TF-01 | TF_012, TF_013, TF_015, TF_016 should reject | If ParaBank accepts, test annotates `defect` and asserts confirmation text for the submitted amount |

Excess amount uses `floor(available) + 1` on the lowest-balance account, not huge values.

## Messages

| Outcome | Text |
|---------|------|
| Success heading | `Transfer Complete!` |
| Success body | Pattern: `has been transferred from account #<from> to account #<to>` |
| Internal error | `An internal error has occurred and has been logged.` |

## Traceability

REQ-TF-* maps to TF_* titles. **Verify:** `npx playwright test tests/parabank/5-transfer-funds.spec.ts --project=chromium`
