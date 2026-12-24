# Playwright Test agent chatmodes (optional)

**What is a chatmode?** A chatmode is a saved **agent preset** in Cursor: a small markdown file (here, **🎭 `*.chatmode.md`**) that tells the chat which **role** to play, which **tools** to prefer, and how to **behave** for that task.

Playwright exposes Planner / Generator / Healer through this **legacy VS Code/Cursor loop** (`init-agents --loop vscode-legacy`). You do **not** need chatmodes for this repo: connect **`playwright-test` MCP** in `.cursor/mcp.json` and use normal Agent chat with the same tools. Chatmodes are optional shortcuts if you like separate sessions per role.

MCP and chatmodes are separate steps: enable **`playwright-test`** under **Settings → MCP** even when you use chatmodes. Workflow diagram: [docs/how-it-works.md](../../docs/how-it-works.md).

**Optional folder.** Repo layout: [docs/repo-layout.md](../../docs/repo-layout.md).

Running **`npx playwright init-agents`** scaffolds the **🎭 `*.chatmode.md`** files here (not committed until you run the command). This README is maintained in the repo.

| File (after `init-agents`) | Agent |
|----------------------------|--------|
| `🎭 planner.chatmode.md` | `playwright-test-planner` - explore UI, `planner_save_plan` → `specs/` |
| `🎭 generator.chatmode.md` | `playwright-test-generator` - `generator_write_test` from a plan |
| `🎭 healer.chatmode.md` | `playwright-test-healer` - `test_run`, `test_debug`, fix specs |

**Generate once (repo root):**

```bash
npx playwright init-agents --loop vscode-legacy --project chromium
```

ParaBank requirements live under **`specs/<module>/`** - extend those folders; do not replace them. **Review any generated specs** against [AGENTS.md](../../AGENTS.md) (no extra login specs).

See [specs/README.md](../../specs/README.md), [docs/mcp/README.md](../../docs/mcp/README.md), [docs/workflow.md](../../docs/workflow.md).