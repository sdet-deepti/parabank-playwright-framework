import { test, expect, Page } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { OpenNewAccountPage, OpenAccountTypeLabel } from '../../src/pages/parabank/open-new-account.page';
import { AccountPage } from '../../src/pages/parabank/account.page';
import { openAccountData } from '../../test-data/open-account.data';

// Spec: specs/open-account/open-account-requirements.md (ONA_001 to ONA_010 map to REQ-ONA-001 to REQ-ONA-010).

const { minimumOpeningDeposit, accountTypes, accountTypeValues, successHeading, successMessage, internalErrorMessage } =
    openAccountData;

// Customer accounts whose available balance can fund the $100 minimum opening deposit, richest first.
async function fundSourceIds(page: Page): Promise<string[]> {
    const accounts = await new AccountPage(page).loadAccounts();
    const funded = accounts
        .filter((account) => account.available >= minimumOpeningDeposit)
        .sort((a, b) => b.available - a.available)
        .map((account) => account.id);
    expect(funded.length, `No account has the $${minimumOpeningDeposit} available to open a new account`).toBeGreaterThan(0);
    return funded;
}

async function navigateToOpenNewAccount(page: Page): Promise<OpenNewAccountPage> {
    const openPage = new OpenNewAccountPage(page);
    await new AccountServicesMenuPage(page).openOpenNewAccount();
    return openPage;
}

async function submitOpenAccount(
    page: Page,
    accountType: OpenAccountTypeLabel,
    fundSourceId: string
): Promise<OpenNewAccountPage> {
    const openPage = await navigateToOpenNewAccount(page);
    await openPage.waitForFundSourceAccounts();
    await openPage.selectAccountType(accountType);
    await openPage.selectFundSourceByNumber(fundSourceId);
    await openPage.clickOpenNewAccount();
    return openPage;
}

test.describe('ParaBank Open New Account', () => {

    test.beforeEach(async ({ page }) => {
        await ensureParabankSession(page);
    });

    test('ONA_001 (REQ-ONA-001) Navigate to Open New Account', async ({ page }) => {
        const openPage = await navigateToOpenNewAccount(page);

        await expect(page).toHaveURL(/\/openaccount\.htm/);
        await expect(openPage.pageHeading).toBeVisible();
        await expect(openPage.accountType).toBeVisible();
        await expect(openPage.fromAccountId).toBeVisible();
        await expect(openPage.openNewAccountButton).toBeVisible();
    });

    test('ONA_002 (REQ-ONA-002) Verify account type dropdown options', async ({ page }) => {
        const openPage = await navigateToOpenNewAccount(page);

        await expect(openPage.accountType.locator('option')).toHaveText([accountTypes.checking, accountTypes.savings]);
        await expect(openPage.accountType).toHaveValue(accountTypeValues.checking);
    });

    test('ONA_003 (REQ-ONA-003) Open a new Checking account', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await submitOpenAccount(page, accountTypes.checking, fundSourceId);

        await expect(page).toHaveURL(/\/openaccount\.htm/);
        await expect(openPage.openAccountResult).toBeVisible();
        await expect(openPage.successMessage).toBeVisible();
        await expect(openPage.newAccountIdLink).toBeVisible();
    });

    test('ONA_004 (REQ-ONA-004) Open a new Savings account', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await submitOpenAccount(page, accountTypes.savings, fundSourceId);

        await expect(page).toHaveURL(/\/openaccount\.htm/);
        await expect(openPage.successMessage).toBeVisible();
        await expect(openPage.newAccountIdLink).toBeVisible();
    });

    // A funded account that is not the dropdown default must also work as the fund source. If the customer has only
    // one funded account, a second one is opened first (from the default) so this test never depends on leftovers.
    test('ONA_005 (REQ-ONA-005) Select an existing source account', async ({ page }) => {
        const funded = await fundSourceIds(page);
        let openPage = await navigateToOpenNewAccount(page);
        await openPage.waitForFundSourceAccounts();
        const defaultFundSource = (await openPage.fromAccountId.locator('option').first().innerText()).trim();

        let alternate = funded.find((id) => id !== defaultFundSource);
        if (!alternate) {
            openPage = await submitOpenAccount(page, accountTypes.savings, defaultFundSource);
            alternate = await openPage.getOpenedAccountNumber();
        }

        openPage = await navigateToOpenNewAccount(page);
        await openPage.waitForFundSourceAccounts();
        await openPage.selectAccountType(accountTypes.savings);
        await openPage.selectFundSourceByNumber(alternate);
        await expect(openPage.fromAccountId).toHaveValue(alternate);
        await openPage.clickOpenNewAccount();

        await expect(openPage.successMessage).toBeVisible();
        await expect(openPage.newAccountIdLink).toBeVisible();
    });

    test('ONA_006 (REQ-ONA-006) Verify successful account creation message', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await submitOpenAccount(page, accountTypes.checking, fundSourceId);

        await expect(openPage.successHeading).toHaveText(successHeading);
        await expect(openPage.successMessage).toHaveText(successMessage);
    });

    test('ONA_007 (REQ-ONA-007) Verify newly created account number', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await submitOpenAccount(page, accountTypes.savings, fundSourceId);

        await expect(openPage.successMessage).toBeVisible();
        await expect(openPage.openAccountResult).toContainText(openAccountData.newAccountNumberLabel);
        const accountNumber = await openPage.getOpenedAccountNumber();
        await expect(openPage.newAccountIdLink).toHaveText(accountNumber);
        await expect(openPage.newAccountIdLink).toHaveAttribute('href', `activity.htm?id=${accountNumber}`);
    });

    test('ONA_008 (REQ-ONA-008) Verify newly created account appears in Accounts Overview', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await submitOpenAccount(page, accountTypes.checking, fundSourceId);
        await expect(openPage.successMessage).toBeVisible();
        const accountNumber = await openPage.getOpenedAccountNumber();

        const overview = new AccountPage(page);
        await overview.openAccountsOverview();
        await overview.verifyAccountsOverviewDisplayed();
        await expect(overview.accountOverviewLink(accountNumber)).toBeVisible();
    });

    test('ONA_009 (REQ-ONA-009) Submit without selecting account type', async ({ page }) => {
        const [fundSourceId] = await fundSourceIds(page);
        const openPage = await navigateToOpenNewAccount(page);
        await openPage.waitForFundSourceAccounts();

        await expect(openPage.accountType).toHaveValue(accountTypeValues.checking);
        await openPage.selectFundSourceByNumber(fundSourceId);
        await openPage.clickOpenNewAccount();

        await expect(openPage.successMessage).toBeVisible();
        await expect(openPage.newAccountIdLink).toBeVisible();
    });

    // The form only renders after the customer's account list loads, so "no source account" can only be reached by
    // making that request fail. ParaBank then shows its internal error page and never offers the form.
    test('ONA_010 (REQ-ONA-010) Open New Account without a source account', { tag: '@negative' }, async ({ page }) => {
        await page.route('**/services_proxy/bank/customers/*/accounts', (route) => route.abort());

        const openPage = await navigateToOpenNewAccount(page);

        await expect(openPage.errorMessage).toHaveText(internalErrorMessage);
        await expect(openPage.openNewAccountButton).toBeHidden();
        await expect(openPage.fromAccountId.locator('option')).toHaveCount(0);
        await expect(openPage.successMessage).toBeHidden();
    });
});
