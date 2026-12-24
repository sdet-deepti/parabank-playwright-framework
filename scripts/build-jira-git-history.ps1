# Builds cumulative commits and branch refs named after Jira keys (KAN-*).
# WARNING: Removes existing .git in the repo root and re-initializes.
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')

Set-Location $root

if (-not (git config user.email 2>$null) -or -not (git config user.name 2>$null)) {
    Write-Error @"
Git user.name / user.email are not set. Run once (use your real name/email):

  git config --global user.name \"Your Name\"
  git config --global user.email \"you@example.com\"
"@
}

$gitDir = Join-Path $root '.git'
if (Test-Path $gitDir) {
    Remove-Item -Recurse -Force $gitDir
}

git init -b main | Out-Null

$layers = @(
    @{
        Branch = 'KAN-11'
        Message = 'feat(KAN-11): framework foundation (POM, CI, MCP, session helpers)'
        Paths = @(
            '.gitignore'
            'package.json'
            'package-lock.json'
            'tsconfig.json'
            'playwright.config.ts'
            'README.md'
            'AGENTS.md'
            '.github/workflows/playwright.yml'
            '.github/chatmodes/README.md'
            'docs/README.md'
            'docs/how-it-works.md'
            'docs/workflow.md'
            'docs/repo-layout.md'
            'docs/mcp/README.md'
            'docs/mcp/playwright-test.workspace.example.json'
            'docs/mcp/playwright-test.user.example.json'
            'docs/mcp/playwright-test.vscode.example.json'
            '.cursor/README.md'
            '.cursor/mcp.example.json'
            '.cursor/rules/model-roles.mdc'
            'specs/README.md'
            'src/pages/base/base.page.ts'
            'src/pages/parabank/home.page.ts'
            'src/utils/money.ts'
            'src/utils/registration-state.ts'
            'src/utils/parabank-session.ts'
            'test-data/parabank-registration.data.ts'
        )
    }
    @{
        Branch = 'KAN-2'
        Message = 'feat(KAN-2): automate Registration module (REG_001–REG_017)'
        Paths = @(
            'specs/registration/registration-requirements.md'
            'test-data/parabank-register-new-user.data.ts'
            'src/pages/parabank/register.page.ts'
            'tests/parabank/1-register.spec.ts'
        )
    }
    @{
        Branch = 'KAN-3'
        Message = 'feat(KAN-3): automate Login module (TC-LOG-01–13)'
        Paths = @(
            'specs/login/login-requirements.md'
            'test-data/parabank-login.data.ts'
            'tests/parabank/parabank-login.spec.ts'
        )
    }
    @{
        Branch = 'KAN-4'
        Message = 'feat(KAN-4): automate Open New Account (ONA_001–ONA_010)'
        Paths = @(
            'specs/open-account/open-account-requirements.md'
            'test-data/open-account.data.ts'
            'src/pages/components/account-select.component.ts'
            'src/pages/parabank/open-new-account.page.ts'
            'src/pages/parabank/account-services.menu.page.ts'
            'src/pages/parabank/account.page.ts'
            'tests/parabank/3-open-account.spec.ts'
        )
    }
    @{
        Branch = 'KAN-5'
        Message = 'feat(KAN-5): automate Accounts Overview (AO_001–AO_011)'
        Paths = @(
            'specs/accounts-overview/accounts-overview-requirements.md'
            'test-data/accounts-overview.data.ts'
            'src/pages/parabank/activity.page.ts'
            'tests/parabank/4-accounts-overview.spec.ts'
        )
    }
    @{
        Branch = 'KAN-6'
        Message = 'feat(KAN-6): automate Transfer Funds (TF_001–TF_016)'
        Paths = @(
            'specs/transfer-funds/transfer-funds-requirements.md'
            'test-data/transfer-funds.data.ts'
            'src/pages/parabank/transfer-funds.page.ts'
            'tests/parabank/5-transfer-funds.spec.ts'
        )
    }
    @{
        Branch = 'KAN-7'
        Message = 'feat(KAN-7): automate Find Transactions (FT_001–FT_016)'
        Paths = @(
            'specs/find-transactions/find-transactions-requirements.md'
            'test-data/find-transactions.data.ts'
            'src/pages/parabank/find-transactions.page.ts'
            'tests/parabank/7-find-transactions.spec.ts'
        )
    }
    @{
        Branch = 'KAN-8'
        Message = 'feat(KAN-8): automate Bill Pay (BP_001–BP_022)'
        Paths = @(
            'specs/bill-pay/bill-pay-requirements.md'
            'test-data/bill-pay.data.ts'
            'src/pages/parabank/bill-pay.page.ts'
            'tests/parabank/6-bill-pay.spec.ts'
        )
    }
    @{
        Branch = 'KAN-9'
        Message = 'feat(KAN-9): automate Request Loan (RL_001–RL_018)'
        Paths = @(
            'specs/request-loan/request-loan-requirements.md'
            'test-data/request-loan.data.ts'
            'src/pages/parabank/request-loan.page.ts'
            'tests/parabank/8-request-loan.spec.ts'
        )
    }
    @{
        Branch = 'KAN-12'
        Message = 'feat(KAN-12): automate Logout module (LO_001–LO_011)'
        Paths = @(
            'specs/logout/logout-requirements.md'
            'test-data/logout.data.ts'
            'tests/parabank/9-logout.spec.ts'
        )
    }
    @{
        Branch = 'KAN-13'
        Message = 'feat(KAN-13): account services E2E (one login, one session)'
        Paths = @(
            'test-data/parabank-e2e.data.ts'
            'tests/parabank/parabank-e2e.spec.ts'
        )
    }
    @{
        Branch = 'main'
        Message = 'docs(KAN-1): presentation outline and Jira branch map'
        Paths = @(
            'docs/presentation-outline.md'
            'docs/jira-github-branches.md'
            'docs/README.md'
            'scripts/build-jira-git-history.ps1'
        )
    }
)

foreach ($layer in $layers) {
    $missing = @($layer.Paths | Where-Object { -not (Test-Path (Join-Path $root $_)) })
    if ($missing.Count -gt 0) {
        Write-Error "Missing paths for $($layer.Branch):`n$($missing -join "`n")"
    }
    git add -- @($layer.Paths)
    git commit -m $layer.Message | Out-Null
    if ($layer.Branch -ne 'main') {
        git branch $layer.Branch
    }
}

Write-Host 'Done. Branches:'
git branch -a