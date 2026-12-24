# Jira issue keys → GitHub branches

Synced from Jira project **KAN** (`jira-mcp-test.atlassian.net`). Each branch name matches the issue key. Commits are **cumulative** (later branches include earlier work)—portfolio traceability, not original commit dates.

| Branch | Jira summary | Files (layer) |
|--------|----------------|---------------|
| `KAN-11` | PNA: Framework foundation (POM, CI, MCP, session helpers) | Package, config, CI, docs, `BasePage`, `money.ts`, session helpers, saved user data, `HomePage` |
| `KAN-2` | PNA: Automate Registration module (REG_001–REG_017) | `specs/registration/`, register POM, `1-register.spec.ts` |
| `KAN-3` | PNA: Automate Login module (TC-LOG-01–13) | `specs/login/`, login data, `parabank-login.spec.ts` |
| `KAN-4` | PNA: Automate Open New Account (ONA_001–ONA_010) | Open account spec, POM, `AccountSelect` |
| `KAN-5` | PNA: Automate Accounts Overview (AO_001–AO_011) | Overview spec, `ActivityPage` |
| `KAN-6` | PNA: Automate Transfer Funds (TF_001–TF_016) | Transfer spec, POM |
| `KAN-7` | PNA: Automate Find Transactions (FT_001–FT_016) | Find transactions spec, POM |
| `KAN-8` | PNA: Automate Bill Pay (BP_001–BP_022) | Bill pay spec, POM |
| `KAN-9` | PNA: Automate Request Loan (RL_001–RL_018) | Request loan spec, POM |
| `KAN-12` | PNA: Automate Logout module (LO_001–LO_011) | Logout spec, data |
| `KAN-13` | PNA: Account services E2E (one login, one session) | `parabank-e2e.spec.ts`, E2E data |
| `main` | Epic **KAN-1** — PNA: ParaBank Playwright automation | Above + `presentation-outline.md`, this doc, build script |

**No separate branches**

| Keys | Role |
|------|------|
| [KAN-10](https://jira-mcp-test.atlassian.net/browse/KAN-10) | Defect epic |
| [KAN-14](https://jira-mcp-test.atlassian.net/browse/KAN-14) … [KAN-19](https://jira-mcp-test.atlassian.net/browse/KAN-19) | DEFECT-LOG-01, TF-01, LOG-02, BP-01, BP-02, RL-01 (in module tests) |

**Build history** (re-creates `.git`):

```powershell
cd "c:\Users\Deepti Yadav\parabank-playwright-framework"
.\scripts\build-jira-git-history.ps1
```

**Remote (SSH from WSL — keys on WSL):**

```bash
cd "/mnt/c/Users/Deepti Yadav/parabank-playwright-framework"
git remote set-url origin git@github.com:sdet-deepti/parabank-playwright-framework.git
git push -u origin main
git push origin KAN-11 KAN-2 KAN-3 KAN-4 KAN-5 KAN-6 KAN-7 KAN-8 KAN-9 KAN-12 KAN-13
```

**Pull requests (GitHub MRs):** one open PR per story, incremental diff (`KAN-11` → `KAN-2` → … → `main`):

```bash
chmod +x scripts/create-jira-pull-requests.sh
./scripts/create-jira-pull-requests.sh
./scripts/patch-pr-bodies.sh    # Summary + Scope + Jira + test plan on each PR
./scripts/merge-open-jira-prs.sh
gh pr list
```

PR description templates live in `scripts/pr-bodies/pr-*.md` (one file per PR number). `patch-pr-bodies.sh` uses the GitHub API (`gh api`) because `gh pr edit` can fail on some repos.