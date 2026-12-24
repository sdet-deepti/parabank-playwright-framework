# How it works

## How the framework was built

Five steps on ParaBank: **spec-driven** requirements → **`playwright-test` MCP** → **Planner + Generator** → **Healer** (modules + E2E) → **prove** with CLI or MCP.

| Step | Summary | In the repo |
|------|---------|-------------|
| **1. Spec-driven** | Requirements and test IDs before automation; REQ ↔ TC ↔ Playwright traceability. | [`specs/README.md`](../specs/README.md), e.g. [login-requirements.md](../specs/login/login-requirements.md) |
| **2. MCP** | Cursor **`playwright-test`** (`run-test-mcp-server`): `browser_*`, `test_list`, `test_run` - same `playwright.config.ts` as CLI. | [`.cursor/mcp.json`](../.cursor/mcp.json), [mcp/README.md](./mcp/README.md) |
| **3. Planner + Generator** | Planner extends `specs/`; Generator adds tests (`generator_write_test`) and POM. Optional: `init-agents` → [`.github/chatmodes/`](../.github/chatmodes/README.md). | `tests/parabank/`, `src/pages/` |
| **4. Healer + E2E** | `test_run` / `test_debug` to stabilise modules and **`parabank-e2e.spec.ts`** (one login through account services). | [workflow.md](./workflow.md) § J8 |
| **5. Prove** | **132** tests (**131** run, **1** skipped `AO_011`); full suite on CLI. MCP: one module per `test_run`. | [README.md](../README.md) |

### Build flow (high level)

```mermaid
flowchart LR
  SD[1 Spec-driven]
  MCP[2 MCP]
  PG[3 Planner + Generator]
  H[4 Healer + E2E]
  R[5 Prove]
  SD --> MCP --> PG --> H --> R
```

### Spec-driven → Planner → Generator → Healer (detail)

This is the loop we used (and still use for new modules). **MCP** is the shared bridge: live exploration, planning, generation, and healing all call the same server and config.

```mermaid
flowchart TB
  subgraph inputs["Inputs"]
    PB[(ParaBank demo site)]
    BIZ[Product / QA intent]
  end

  subgraph spec["1 Spec-driven"]
    SPECS["specs/&lt;module&gt;/*-requirements.md"]
    IDS["REQ-* ↔ TC-* ↔ test title"]
  end

  subgraph mcp["playwright-test MCP"]
    BR["browser_* (navigate, snapshot, click…)"]
    TR["test_list · test_run · test_debug"]
  end

  subgraph plan["Planner (optional chatmode)"]
    P1["Explore UI on live ParaBank"]
    P2["planner_setup_page · planner_save_plan"]
    P3["Update or add requirements in specs/"]
  end

  subgraph gen["Generator (optional chatmode)"]
    G1["Read plan / requirements"]
    G2["generator_write_test + POM in src/pages"]
    G3["test-data/*.data.ts"]
  end

  subgraph auto["Automation (committed)"]
    TESTS["tests/parabank/*.spec.ts"]
    PO["Page objects · session helpers"]
  end

  subgraph heal["Healer (optional chatmode)"]
    H1["test_run one module"]
    H2["test_debug failures · traces"]
    H3["Fix waits, locators, assertions"]
  end

  subgraph prove["Prove (CLI + E2E)"]
    CLI["npx playwright test (full suite)"]
    E2E["parabank-e2e.spec.ts (one journey)"]
  end

  BIZ --> SPECS
  PB --> BR
  BR --> P1
  P1 --> P2 --> P3
  P3 --> SPECS
  SPECS --> IDS
  IDS --> G1
  G1 --> G2 --> G3
  G2 --> PO
  G3 --> TESTS
  PO --> TESTS
  TR --> H1
  H1 --> H2 --> H3
  H3 --> TESTS
  TESTS --> CLI
  TESTS --> E2E
  TESTS --> TR
```

**Roles in plain language**

| Role | What it does | Typical MCP tools | Output |
|------|----------------|-------------------|--------|
| **Spec-driven (you)** | Name journeys, REQ IDs, and expected behaviour before or while automating. | `browser_*` for discovery | `specs/` markdown |
| **Planner** | Walk the app, capture steps and locators, save a structured plan. | `planner_*`, `browser_*` | Richer `specs/` (plans, probe notes) |
| **Generator** | Turn requirements/plan into Playwright tests and page objects. | `generator_*` | `tests/parabank/`, `src/pages/`, `test-data/` |
| **Healer** | Run tests, read failures, adjust code until the module is stable. | `test_run`, `test_debug`, `browser_*` | Green module specs; then wire **E2E** |
| **Prove** | Regression for demos and CI. | `test_run` per file, or CLI for all **132** | Report, [README.md](../README.md) commands |

Connect **`playwright-test` MCP** in Cursor before using Planner / Generator / Healer in Agent chat (step 2 in the table above). **Chatmodes** (`.github/chatmodes/*.chatmode.md`) are optional presets for the same roles; see [chatmodes README](../.github/chatmodes/README.md).

**Demo path:** requirements in `specs/` → MCP or CLI on login → `parabank-e2e.spec.ts` → commands in [README.md](../README.md).

**Layout:** [repo-layout.md](./repo-layout.md) · **Journeys:** [workflow.md](./workflow.md) (J1–J15)