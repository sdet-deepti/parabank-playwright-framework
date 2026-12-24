# Agent guide - ParaBank Playwright framework

Reply as a QA automation engineer. Specs in `tests/parabank/`:

| Spec | Role |
|------|------|
| `parabank-e2e.spec.ts` | One sequential E2E. **Login once** via `ensureParabankSession(page)`. |
| `parabank-login.spec.ts` | Login module (TC-LOG-*). Logs in by design. |
| `1-register.spec.ts` | Registration module (REG_*). |
| `3-open-account.spec.ts` | Open New Account module (ONA_*). Session via `ensureParabankSession` only. |
| `4-accounts-overview.spec.ts` | Accounts Overview module (AO_*). Session via `ensureParabankSession` only. |
| `5-transfer-funds.spec.ts` | Transfer Funds module (TF_*). One shared session per file (serial); session via `ensureParabankSessionWithRetry` in `beforeAll`. |
| `6-bill-pay.spec.ts` | Bill Pay module (BP_*). One shared session per file (serial); session via `ensureParabankSessionWithRetry` in `beforeAll`. |
| `7-find-transactions.spec.ts` | Find Transactions module (FT_*). One shared session per file (serial); session via `ensureParabankSessionWithRetry` in `beforeAll`. |
| `8-request-loan.spec.ts` | Request Loan module (RL_*). One shared session per file (serial); session via `ensureParabankSessionWithRetry` in `beforeAll`. |
| `9-logout.spec.ts` | Logout module (LO_*). Session via `ensureParabankSession` in `beforeEach`; logs out inside each test. |

Do not add further specs that log in again. Extend the E2E flow, or add a module spec with its own requirements doc under `specs/<module>/`.

## Rules

Model roles (plan / implement / review): user rule `model-roles.mdc` (in your Cursor rules, not in this repo).

- Page classes: locators and UI actions only.
- Spec: flow steps and `expect` assertions. Test titles start with the test case ID (`TC-LOG-04`, `REG_006`).
- Data: `test-data/parabank-registration.data.ts` (saved login credentials; never overwrite or re-register that user), `parabank-e2e.data.ts`, `parabank-login.data.ts`, `parabank-register-new-user.data.ts`, `open-account.data.ts`, `accounts-overview.data.ts`, `transfer-funds.data.ts`, `bill-pay.data.ts`, `find-transactions.data.ts`, `request-loan.data.ts`, `logout.data.ts`. Positive registration tests use `buildNewUser()` for a unique username. `registration-state.json` = skip register only; do not store alternate usernames there.
- `BasePage` = constructor + `navigateTo` only. Log Out lives in `AccountServicesMenuPage`; account dropdowns use the `AccountSelect` component (`src/pages/components/`), which asserts the option exists before select.
- Base URL: `https://parabank.parasoft.com/parabank/` (trailing slash).
- No `waitForTimeout`.
- Shared helpers, do not re-copy them into specs: `src/utils/money.ts` (`parseUsdAmount`, `formatUsd`), `AccountPage.loadAccounts()` (ids, balances, available), `ensureParabankSessionWithRetry` (shared-session `beforeAll`).
- ParaBank keeps every validation span in the DOM, hidden. Assert on `.error:visible` (page-object `visibleErrors()`) and wait with the page's `waitForOutcome()`. `toContainText`/`allTextContents` on those panels pass vacuously, and `toHaveCount(0)` on hidden text is wrong (use `toBeHidden`).
- Activity pages show "No transactions found." until the transactions request returns. Wait for that response (row count = response length) before reading rows.
- Where the spec says reject but ParaBank accepts (DEFECT-TF-01, DEFECT-BP-01, DEFECT-RL-01), a rejection must show a visible error; an acceptance adds a `defect` annotation and still asserts what was submitted. Never pass silently. BP_010 does the same for DEFECT-BP-02 (confirmation shown, no transaction recorded) when the live site behaves that way.
- The shared site and customer are mutable. Excess-amount tests use `max(0, floor(available)) + 1`, never huge values, so an accepted defect cannot drain the customer. Validation tests need no funds and must not require a funded account.
- Payee account numbers must fit a 32-bit int; ParaBank answers HTTP 400 for longer ones.
- The public site can misbehave independently of the tests: the loan provider times out after 30 s (`error.timeout`, shown as Denied with no message), accounts can return HTTP 500, and Cloudflare can show a "Performing security verification" page. Read the failure screenshot before changing a test.
- Windows PowerShell: quote Playwright grep patterns with single quotes (`-g 'A|B'`); double quotes split on `|`.
- **Docs move with code.** In the same change as any code edit, update the docs it affects. Do not finish a task with stale docs.

| Change | Update |
|--------|--------|
| `src/`, `tests/`, `test-data/`, or `playwright.config.ts` | `docs/workflow.md` (folder map, test data, session helper, J1–J15) |
| MCP config, `docs/mcp/`, or repo folder map | `docs/repo-layout.md`, `docs/mcp/README.md`, `README.md`, `docs/README.md`, `.cursor/README.md` |
| Test case added, removed, renamed, or expectation changed | Matching `specs/<module>/*-requirements.md` + traceability table |
| New or removed file, spec, or run command | `README.md`, this spec table, `docs/README.md` index if doc paths change |
| New rule or convention | This file |

After editing, grep the docs for any renamed or removed identifier and fix every hit.
- Before changing shared files, copy them to `.checkpoints/<name>/` (gitignored), run the affected specs, and restore the copy if results get worse.

## Docs

- `README.md`: **human entry** (start here, setup, CLI + MCP demo commands).
- `docs/README.md`: short index pointing at `README.md` and other docs.
- `docs/repo-layout.md`: **key folders** map.
- `docs/how-it-works.md`: five-step build story (spec-driven → MCP → planner/generator → healer/E2E → prove).
- `docs/workflow.md`: journeys J1–J15, POM, test data, session helpers, per-spec flows.
- `docs/mcp/README.md` + [`.cursor/mcp.json`](.cursor/mcp.json): **`playwright-test`** MCP enablement.
- `README.md`: spec ↔ requirements table and per-module CLI commands.
- **`specs/`** (repo root): `specs/README.md` + `specs/<module>/*-requirements.md`.
- `.cursor/README.md`, `.github/chatmodes/README.md`: MCP pointer and optional `init-agents`.

## Run

```bash
npx playwright test --project=chromium
npx playwright test tests/parabank/parabank-e2e.spec.ts --project=chromium
npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium
npx playwright test tests/parabank/1-register.spec.ts --project=chromium
npx playwright test tests/parabank/3-open-account.spec.ts --project=chromium
npx playwright test tests/parabank/4-accounts-overview.spec.ts --project=chromium
npx playwright test tests/parabank/5-transfer-funds.spec.ts --project=chromium
npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium
npx playwright test tests/parabank/7-find-transactions.spec.ts --project=chromium
npx playwright test tests/parabank/8-request-loan.spec.ts --project=chromium
npx playwright test tests/parabank/9-logout.spec.ts --project=chromium
```