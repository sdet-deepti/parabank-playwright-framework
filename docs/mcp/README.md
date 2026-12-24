# `playwright-test` MCP templates

**Required for this repo’s Cursor workflow** (exploration, `test_run`, Planner/Generator/Healer). Copy a template to `.cursor/mcp.json` as part of [README.md](../../README.md) setup.

| File | Use |
|------|-----|
| [playwright-test.workspace.example.json](./playwright-test.workspace.example.json) | Copy → `.cursor/mcp.json` |
| [playwright-test.user.example.json](./playwright-test.user.example.json) | User-level MCP (optional) |
| [playwright-test.vscode.example.json](./playwright-test.vscode.example.json) | VS Code-style (optional) |

This project uses **`playwright-test`** only (not legacy `@playwright/mcp`).

**Optional — Atlassian (Jira) MCP:** remote **`atlassian`** at `https://mcp.atlassian.com/v2/mcp` (workspace example pins `?site=jira-mcp-test.atlassian.net`). Enable in **Customize → MCPs** and complete OAuth. If the UI hangs on **Exchanging token**, use only one Atlassian entry (disable the Marketplace plugin if you also have `mcp.json`), **Logout** under the server, fully restart Cursor, try again. Check **View → Output → MCP Logs** for `401 after successful authentication` or JSON parse errors on exchange. Update Cursor to the latest build if exchange fails with 404. API-token auth: [Atlassian guide](https://developer.atlassian.com/cloud/rovo-mcp/guides/configuring-authentication-via-api-token/) in user-level `~/.cursor/mcp.json`.

Example `test_run` payload:

```json
locations: ["tests/parabank/parabank-login.spec.ts"]
projects: ["chromium"]
```

Full suite (**132** listed; **131** run, **1** skipped) → `npx playwright test --project=chromium`, not one MCP call.

If MCP will not start, check **View → Output → MCP Logs** and match `npx.cmd` in `.cursor/mcp.json` to `where npx` on Windows.