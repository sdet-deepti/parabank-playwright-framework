# ParaBank Playwright Framework

Playwright + TypeScript + Page Object Model for the [ParaBank](https://parabank.parasoft.com/parabank/index.htm) public demo (`workers: 1`, one shared customer). Requirements in **`specs/`**, automation in **`tests/parabank/`**, explored and replayed through Cursor **`playwright-test` MCP** (`browser_*`, `test_run`) and the same **`npx playwright test`** CLI.

## Start here

| Order | Read | Why |
|------:|------|-----|
| 1 | [README.md](README.md) | Setup (npm + **`playwright-test` MCP**), run commands, spec ↔ requirements map — [Setup](#setup-cli--cursor-mcp) · [Run tests](#run-tests-cli) · [Specs table](#specs-and-requirements) |
| 2 | [docs/how-it-works.md](docs/how-it-works.md) | Flow diagram: spec-driven → MCP → Planner → Generator → Healer → prove |
| 3 | [docs/workflow.md](docs/workflow.md) | Journeys (J1–J15), session helpers, POM, test data |
| 4 | One module (requirements → tests → page object) | Every feature uses the same three layers. **Login example:** [login-requirements.md](specs/login/login-requirements.md) → [parabank-login.spec.ts](tests/parabank/parabank-login.spec.ts) → [home.page.ts](src/pages/parabank/home.page.ts) |
| 5 | [specs/README.md](specs/README.md) | Module index (same map as below, with per-module run shortcuts) |

Skip on day one: [AGENTS.md](AGENTS.md) (for Cursor agents), [.github/chatmodes/README.md](.github/chatmodes/README.md) (optional legacy presets).

**Doc index:** [docs/README.md](docs/README.md).

## Setup (CLI + Cursor MCP)

This framework was built with **`playwright-test` MCP** in Cursor (live exploration, `test_list`, `test_run`, Planner/Generator/Healer tools). Enable it for Agent chat, not only terminal runs.

```bash
npm install
npx playwright install chromium
cp docs/mcp/playwright-test.workspace.example.json .cursor/mcp.json
```

In Cursor: **Settings → MCP** → **`playwright-test` connected** (reload the window if tools are missing).

Templates and troubleshooting: [docs/mcp/README.md](docs/mcp/README.md). `.cursor/mcp.json` uses Windows `npx.cmd`; adjust if `where npx` differs. WSL: run the same commands from the repo root (quote the path if your username has spaces).

## Specs and requirements

| Spec | Test IDs | Runs | Requirements |
|------|----------|-----:|--------------|
| `tests/parabank/1-register.spec.ts` | REG_001–REG_017 | 14 | [registration-requirements.md](specs/registration/registration-requirements.md) |
| `tests/parabank/parabank-login.spec.ts` | TC-LOG-01, 02, 04–10, 12, 13 | 11 | [login-requirements.md](specs/login/login-requirements.md) |
| `tests/parabank/3-open-account.spec.ts` | ONA_001–ONA_010 | 10 | [open-account-requirements.md](specs/open-account/open-account-requirements.md) |
| `tests/parabank/4-accounts-overview.spec.ts` | AO_001–AO_010 (+ AO_011 skip) | 10 + 1 skip | [accounts-overview-requirements.md](specs/accounts-overview/accounts-overview-requirements.md) |
| `tests/parabank/5-transfer-funds.spec.ts` | TF_001–TF_016 | 16 | [transfer-funds-requirements.md](specs/transfer-funds/transfer-funds-requirements.md) |
| `tests/parabank/6-bill-pay.spec.ts` | BP_001–BP_022 | 22 | [bill-pay-requirements.md](specs/bill-pay/bill-pay-requirements.md) |
| `tests/parabank/7-find-transactions.spec.ts` | FT_001–FT_016 | 16 | [find-transactions-requirements.md](specs/find-transactions/find-transactions-requirements.md) |
| `tests/parabank/8-request-loan.spec.ts` | RL_001–RL_018 | 18 | [request-loan-requirements.md](specs/request-loan/request-loan-requirements.md) |
| `tests/parabank/9-logout.spec.ts` | LO_001–LO_011 | 13 | [logout-requirements.md](specs/logout/logout-requirements.md) |
| `tests/parabank/parabank-e2e.spec.ts` | One journey | 1 | [workflow.md](docs/workflow.md) § J8 |

**Login (one shared customer, not one login for the whole suite):**

| When | Specs |
|------|--------|
| Log in **each test** | Register, open account, overview (`1`, `3`, `4`), logout (`9`) |
| Log in **once per file** (serial tab) | Transfer, bill pay, find transactions, loan (`5`–`8`) |
| Log in **inside the test** | `parabank-login.spec.ts` |
| Log in **once** for the journey | `parabank-e2e.spec.ts` |

Helpers: `ensureParabankSession` (most modules) and `ensureParabankSessionWithRetry` (specs `5`–`8`). More: [workflow.md](docs/workflow.md) § 2–3.

## Run tests (CLI)

Full regression and CI use the CLI. MCP `test_run` uses the same [playwright.config.ts](playwright.config.ts).

Use **single quotes** on grep patterns that contain `|` (PowerShell).

```bash
# Smoke / intro
npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium

# Full suite (132 listed; 131 run, 1 skipped)
npx playwright test --project=chromium

npx playwright test tests/parabank/1-register.spec.ts --project=chromium
npx playwright test tests/parabank/3-open-account.spec.ts --project=chromium
npx playwright test tests/parabank/4-accounts-overview.spec.ts --project=chromium
npx playwright test tests/parabank/5-transfer-funds.spec.ts --project=chromium
npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium
npx playwright test tests/parabank/7-find-transactions.spec.ts --project=chromium
npx playwright test tests/parabank/8-request-loan.spec.ts --project=chromium
npx playwright test tests/parabank/9-logout.spec.ts --project=chromium
npx playwright test tests/parabank/parabank-e2e.spec.ts --project=chromium

npx playwright show-report
```

Tagged examples: `--grep @smoke`, `--grep @negative`, or `-g 'BP_010'` (test ID in title, not tag).

## Run tests (Cursor MCP)

Primary way to **demo a module**, **heal** failures, and **probe** the live site in Agent chat (`browser_*` + `test_run`). Requires **`playwright-test` connected** (see Setup above).

```text
Run test_list, then test_run with:
locations: ["tests/parabank/parabank-login.spec.ts"]
projects: ["chromium"]
```

**One module per `test_run`** (all **132** in one MCP call often times out). Full suite: CLI above. Exploration example: `browser_navigate` to `https://parabank.parasoft.com/parabank/`.

## Structure

| Topic | File |
|-------|------|
| Folder map | [docs/repo-layout.md](docs/repo-layout.md) |
| Build story + diagram | [docs/how-it-works.md](docs/how-it-works.md) |
| Journeys, POM, test data | [docs/workflow.md](docs/workflow.md) |
| **`playwright-test` MCP** | [docs/mcp/README.md](docs/mcp/README.md), `.cursor/mcp.json` |
| Module requirements | [specs/](specs/) |

Config: [playwright.config.ts](playwright.config.ts). CI: [.github/workflows/playwright.yml](.github/workflows/playwright.yml).