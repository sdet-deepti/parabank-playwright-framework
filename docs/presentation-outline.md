# ParaBank Playwright Framework

**End-to-end UI test automation** for the public ParaBank demo bank  
TypeScript · Playwright · Page Object Model · spec-driven requirements

---

## What this is

- **132 automated UI tests** against the live demo site (no app to install locally)
- **Requirements first:** module tests use IDs in titles (`TC-LOG-04`, `BP_010`, …) tied to `specs/`
- **One regression command** for local runs and GitHub Actions CI
- **Optional AI-assisted workflow:** same tests run from the terminal or from Cursor via MCP

**Application under test:** https://parabank.parasoft.com/parabank/

---

## Get running (about 2 minutes)

```bash
npm install
npx playwright install chromium
```

Run these from **WSL2** (bash) at the repo root. Grep patterns use normal bash quoting (example: `-g 'TF_001|TF_002'`).

**Optional: explore and heal tests in Cursor Agent chat**

1. Copy `docs/mcp/playwright-test.workspace.example.json` → `.cursor/mcp.json`
2. Cursor **Settings → MCP** → enable **playwright-test**

**Then run tests** (next slide)

---

## Full regression (one command)

```bash
npx playwright test --project=chromium
```

| Result | |
|--------|--|
| Tests in suite | **132** total · **131** execute · **1** intentionally skipped |
| After the run | `npx playwright show-report` |
| CI | GitHub Actions runs `npx playwright test` (config has only chromium; same **132** tests as local) |

---

## Run what you need

| I want to… | Command |
|------------|---------|
| Quick smoke (login) | `npx playwright test tests/parabank/parabank-login.spec.ts --project=chromium` |
| One feature area | `npx playwright test tests/parabank/6-bill-pay.spec.ts --project=chromium` |
| One test case by ID | `npx playwright test -g 'BP_010' --project=chromium` |
| Full customer journey in one flow | `npx playwright test tests/parabank/parabank-e2e.spec.ts --project=chromium` |
| Smoke or negative tags | `npx playwright test --grep @smoke --project=chromium` |

---

## What we automate (bank features)

| Area | Examples covered |
|------|------------------|
| Registration & login | Valid/invalid credentials, navigation, session |
| Accounts | Open checking/savings, overview, balances, activity |
| Money movement | Transfer funds, bill pay, validation and limits |
| Search | Find transactions by ID, date, amount |
| Lending | Request loan (approval and denial paths) |
| Logout | Session ends; protected pages blocked |

Each area = **requirements doc** + **Playwright spec** + **page objects** + **test data**

---

## Customer journey (business view)

```mermaid
flowchart LR
  REG[Register / log in]
  ONA[Open account]
  AO[View accounts]
  TF[Transfer funds]
  BP[Pay a bill]
  FT[Find transactions]
  RL[Request a loan]
  LO[Log out]

  REG --> ONA --> AO --> TF --> BP --> FT --> RL --> LO
```

Tests mirror real banking flows on the ParaBank demo, not isolated clicks.

---

## End-to-end test (one login, one session)

**File:** `tests/parabank/parabank-e2e.spec.ts`

```mermaid
flowchart TD
  A[ensureParabankSession] --> B[Open SAVINGS from richest funded account]
  B --> C[Transfer by account index 0 to 1]
  C --> D[Bill pay from test data]
  D --> E[Request loan, denied down payment]
  E --> F[Log out to Customer Login]
```

This is the **single-flow proof** that modules work together after login.

---

## How the repo is organized

```mermaid
flowchart TB
  subgraph requirements["Requirements"]
    SPEC_MD["specs/: scenarios and test IDs"]
  end

  subgraph automation["Automation"]
    TESTS["tests/parabank/: what we assert"]
    PAGES["src/pages/: how we interact with the UI"]
    DATA["test-data/: credentials and inputs"]
  end

  subgraph execution["Execution"]
    CFG["playwright.config.ts"]
    CLI["Terminal: npx playwright test"]
    MCP["Cursor: test_run and browser tools"]
  end

  SPEC_MD --> TESTS
  PAGES --> TESTS
  DATA --> TESTS
  TESTS --> CFG
  CFG --> CLI
  CFG --> MCP
```

**Rule:** Playwright **spec files** hold flows and `expect` assertions; **page classes** hold locators and UI actions only (`AGENTS.md`).

---

## How the suite stays stable

| Challenge on ParaBank | Approach in this framework |
|-----------------------|---------------------------|
| Shared demo customer; balances change | `workers: 1`; safe amounts (`available + 1`, not huge transfers) |
| Flaky login on long modules | Shared session helpers (table below) |
| Validation errors hidden in DOM | Page objects use `visibleErrors()` and `waitForOutcome()`; specs assert what users see |
| Known app bugs | Documented defects; tests fail loud or annotate. Never pass silently. |
| Activity tables load async | Wait for transaction API before reading rows |

**Flaky login: session helpers** (`src/utils/parabank-session.ts`)

| | `ensureParabankSession` | `ensureParabankSessionWithRetry` |
|--|-------------------------|----------------------------------|
| **Problem it addresses** | Login must succeed before module steps run | Same, but **first** login in a long serial file sometimes flakes on the public site |
| **Where it runs** | `3-open-account`, `4-accounts-overview`, `9-logout` (**`beforeEach`**); `parabank-e2e` (once at start). Also `REG_005`, `TC-LOG-02` when the scenario needs a signed-in user. | `5-transfer-funds` through `8-request-loan` only. **`beforeAll`**, serial `describe`. |
| **What it does** | `openLoginPage` → sign in with `parabank-registration.data` → assert **Accounts Overview** | Loop: call `ensureParabankSession`, on throw goto `/` and retry |
| **Self-heal** | If login fails, **register once** (when DB lost user), log out, log in again | Up to **3 attempts** (`maxAttempts` default in code) |

---

## Login strategy (by design)

Matches `docs/workflow.md` and the spec files in `tests/parabank/`.

| Spec | Session pattern |
|------|-----------------|
| `parabank-login.spec.ts` | Login is under test (open login page per case; `TC-LOG-02` uses the helper) |
| `1-register.spec.ts` | Register page each test; only **`REG_005`** uses `ensureParabankSession` |
| `3-open-account.spec.ts`, `4-accounts-overview.spec.ts` | `ensureParabankSession` in **`beforeEach`** |
| `5-transfer-funds.spec.ts` … `8-request-loan.spec.ts` | **Serial** file: one **`beforeAll`** login + `ensureParabankSessionWithRetry` |
| `9-logout.spec.ts` | `ensureParabankSession` in **`beforeEach`**, then each test logs out |
| `parabank-e2e.spec.ts` | **One** `ensureParabankSession`, then menu steps in order |

Saved customer: `test-data/parabank-registration.data.ts` (not re-registered except via helper self-heal).

---

## Build approach (spec → automation → proof)

```mermaid
flowchart LR
  A[Write requirements] --> B[Explore UI via MCP]
  B --> C[Generate / implement tests & POM]
  C --> D[Heal failures against live site]
  D --> E[Prove: CLI + E2E + CI]
```

Requirements stay in the repo; automation and CI prove they still match the live application.

---

## Framework choice and quality engineering shift

### Maintainable framework (not one-off scripts)

I focused on a **maintainable, scalable framework**, not isolated automation scripts.

| Per business module | In the repo |
|---------------------|-------------|
| Specification | `specs/<module>/*-requirements.md` |
| Test scenarios (IDs) | REQ ↔ `TC-*` / `REG_*` / `BP_*` in titles |
| Page objects | `src/pages/parabank/*.page.ts` |
| Automation tests | `tests/parabank/*.spec.ts` |
| Data | `test-data/*.data.ts` |

**Execution modes:** each module runs **independently** (module spec + `npx playwright test <file>`) and together in an **end-to-end business workflow** (`parabank-e2e.spec.ts`).

### Traditional QA → AI-assisted quality engineering

```mermaid
flowchart TB
  subgraph trad["Traditional QA"]
    T1[Manual requirement analysis]
    T2[Manual test design]
    T3[Manual automation coding]
    T4[Manual debugging]
    T1 --> T2 --> T3 --> T4
  end

  subgraph ai["AI-assisted quality engineering"]
    A1[Spec-driven requirements in specs/]
    A2[MCP explore live System Under Test]
    A3[Planner + Generator: plan and implement]
    A4[Healer: stabilize modules]
    A5[Prove: CLI + CI regression]
    A1 --> A2 --> A3 --> A4 --> A5
  end

  trad -.->|shift| ai
```

**Roles in this repo:** see `docs/how-it-works.md` (Planner, Generator, Healer in Agent chat; optional human or model **review** before merge). Committed automation is always plain Playwright + POM.

### How AI supports quality engineering (where time goes)

AI helps me spend **less** time on repetitive work:

- Initial test design and structure  
- Boilerplate automation and page objects  
- Failure investigation (traces, MCP replay, targeted heals)

That frees time for **higher-value** work:

- Test strategy and risk-based testing  
- Business scenarios and customer journeys  
- Exploratory testing  
- Quality improvement (defect governance, stability patterns)

**Important:** MCP accelerates delivery; **proof** is still `npx playwright test` and CI. I remain accountable for assertions, data safety, and what we call a defect vs environmental noise.

### Business outcomes

| Outcome | What it means here |
|---------|-------------------|
| **Better coverage** | **132** checks across banking modules + stitched E2E; negative and validation paths, not only happy path |
| **Faster delivery** | Spec-driven + Generator/Healer shorten module build; module-level `test_run` for quick feedback |
| **Maintainability** | One module = one requirements file + one spec + POM; shared session and money utilities |
| **Quality confidence** | Traceability to `specs/`, CI gate, honest `DEFECT-*` handling, Jira defect epic for the demo site |

---

## Planning and traceability (Jira)

Delivery is planned as **epics → stories/tasks → bugs**, aligned to `specs/` and `tests/parabank/`.

```mermaid
flowchart TB
  E1[Epic: ParaBank automation program]
  E1 --> S1[Stories: one per banking module]
  E1 --> T1[Task: framework / CI / MCP]
  E1 --> S2[Story: E2E journey]
  E2[Epic: ParaBank SUT defects]
  E2 --> B1[Bug: DEFECT-* from requirements]

  S1 --> R1[REQ / TC-ID in repo]
  B1 --> R2[Annotated tests in repo]
```

| Planning layer | What it represents | Repo anchor |
|----------------|-------------------|-------------|
| **Program epic** | Full Playwright coverage of customer banking flows | `specs/README.md`, **132** tests |
| **Module story** | One feature area (login, transfer, bill pay, …) | `specs/<module>/*-requirements.md` + matching `.spec.ts` |
| **Framework task** | Shared harness (POM, session, CI, MCP) | `src/`, `playwright.config.ts`, `.github/workflows/` |
| **E2E story** | Cross-module journey after single login | `parabank-e2e.spec.ts`, `docs/workflow.md` J8 |
| **Defect epic + bugs** | Known demo-site issues, not “automation TODO” | `DEFECT-*` rows in `specs/`; tests document behaviour |

**Tooling:** Atlassian MCP in Cursor (same site as tests). Filter example: `project = KAN AND labels = PNA`.

**Status intent:** Module stories and framework work = **Done** (automated in repo). SUT defect bugs = **Open** (product/demo limitations, covered by tests).