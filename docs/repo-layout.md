# Repository layout

Workspace root: **`parabank-playwright-framework/`** - key folders (not every file).

```text
parabank-playwright-framework/
├── .cursor/
│   ├── mcp.json                  # playwright-test + optional atlassian MCP
│   └── README.md
├── .github/
│   ├── workflows/playwright.yml
│   └── chatmodes/                # optional init-agents
├── specs/                        # requirements at repo root
│   ├── README.md
│   └── <module>/*-requirements.md
├── docs/
│   ├── README.md                 # presentation + setup
│   ├── repo-layout.md            # this file
│   ├── how-it-works.md
│   ├── workflow.md
│   └── mcp/
│       ├── README.md
│       └── playwright-test.workspace.example.json
├── src/
│   ├── pages/ (base, components, parabank/)
│   └── utils/
├── test-data/
├── tests/parabank/
├── playwright.config.ts
├── package.json
├── README.md
└── AGENTS.md
```

| Path | Role |
|------|------|
| `specs/` | Spec-driven requirements |
| `tests/`, `src/`, `test-data/` | Automation (MCP `test_run` + CLI) |
| `.cursor/`, `docs/mcp/` | MCP enablement |
| `docs/` | Documentation |

Setup and runs: [README.md](../README.md). Doc index: [docs/README.md](./README.md).