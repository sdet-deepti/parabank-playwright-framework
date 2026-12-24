import { test, expect, Page } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { parseUsdAmount } from '../../src/utils/money';
import { AccountPage } from '../../src/pages/parabank/account.page';
import { ActivityPage } from '../../src/pages/parabank/activity.page';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { OpenNewAccountPage } from '../../src/pages/parabank/open-new-account.page';
import { HomePage } from '../../src/pages/parabank/home.page';
import { accountsOverviewData } from '../../test-data/accounts-overview.data';
import { openAccountData } from '../../test-data/open-account.data';

// Spec: specs/accounts-overview/accounts-overview-requirements.md (AO_001 to AO_011 map to REQ-AO-001 to REQ-AO-011).

const {
    heading,
    columnHeaders,
    totalRowLabel,
    balanceFootnote,
    accountTypes,
    currencyPattern,
    sampleAccountCount,
    accountDetailsHeading,
    accountActivityHeading,
    noTransactionsMessage
} = accountsOverviewData;

function sampleRowIndices(dataRowCount: number, maxSamples = sampleAccountCount): number[] {
    if (dataRowCount <= 0) {
        return [];
    }
    const indices = new Set<number>([0]);
    if (dataRowCount > 1) {
        indices.add(1);
    }
    if (dataRowCount > 2) {
        indices.add(Math.min(2, dataRowCount - 1));
    }
    return [...indices].slice(0, maxSamples).sort((a, b) => a - b);
}

async function readOverviewRow(
    overview: AccountPage,
    rowIndex: number
): Promise<{ id: string; balance: string; available: string }> {
    const row = overview.accountDataRows().nth(rowIndex);
    const id = (await row.locator('a').first().innerText()).trim();
    const balance = (await row.locator('td').nth(1).innerText()).trim();
    const available = (await row.locator('td').nth(2).innerText()).trim();
    return { id, balance, available };
}

async function sumDisplayedAccountBalances(overview: AccountPage): Promise<number> {
    const rowCount = await overview.accountDataRows().count();
    let sum = 0;
    for (let i = 0; i < rowCount; i++) {
        const { balance } = await readOverviewRow(overview, i);
        sum += parseUsdAmount(balance);
    }
    return sum;
}

async function waitForOverviewReady(overview: AccountPage): Promise<void> {
    await overview.waitForAccountLinks();
}

async function openNewAccountInTest(page: Page): Promise<string> {
    const overview = new AccountPage(page);
    await waitForOverviewReady(overview);
    const [fundSourceId] = await pickFundSourceId(overview);

    const menu = new AccountServicesMenuPage(page);
    const openPage = new OpenNewAccountPage(page);
    await menu.openOpenNewAccount();
    await openPage.waitForFundSourceAccounts();
    await openPage.selectAccountType(openAccountData.accountTypes.checking);
    await openPage.selectFundSourceByNumber(fundSourceId);
    await openPage.clickOpenNewAccount();
    await expect(openPage.successMessage).toBeVisible();
    return openPage.getOpenedAccountNumber();
}

async function pickFundSourceId(overview: AccountPage): Promise<string[]> {
    const rowCount = await overview.accountDataRows().count();
    const eligible: string[] = [];
    for (let i = 0; i < rowCount; i++) {
        const row = await readOverviewRow(overview, i);
        if (parseUsdAmount(row.available) >= openAccountData.minimumOpeningDeposit) {
            eligible.push(row.id);
        }
    }
    expect(eligible.length, 'Need a fund source with sufficient available balance for AO_008').toBeGreaterThan(0);
    return eligible;
}

test.describe('ParaBank Accounts Overview', () => {

    test.beforeEach(async ({ page }) => {
        await ensureParabankSession(page);
    });

    // REQ-AO-001
    test('AO_001 (REQ-AO-001) Navigate to Accounts Overview', async ({ page }) => {
        const menu = new AccountServicesMenuPage(page);
        const overview = new AccountPage(page);

        await menu.openOpenNewAccount();
        await expect(page).toHaveURL(/openaccount\.htm/);

        await overview.openAccountsOverview();
        await overview.verifyAccountsOverviewDisplayed();
        await expect(overview.accountTable).toBeVisible();
        await expect(overview.logOutLink).toBeVisible();
    });

    // REQ-AO-002
    test('AO_002 (REQ-AO-002) Verify Accounts Overview heading', async ({ page }) => {
        const overview = new AccountPage(page);
        await overview.verifyAccountsOverviewDisplayed();
        await expect(overview.accountsOverviewHeading).toHaveText(heading);
        await expect(overview.accountTable.locator('thead th')).toHaveText([...columnHeaders]);
    });

    // REQ-AO-003
    test('AO_003 (REQ-AO-003) Verify account number column', async ({ page }) => {
        const overview = new AccountPage(page);
        await waitForOverviewReady(overview);

        const dataRowCount = await overview.accountDataRows().count();
        expect(dataRowCount).toBeGreaterThan(0);

        for (const index of sampleRowIndices(dataRowCount)) {
            const link = overview.accountRowLinkAt(index);
            const id = (await link.innerText()).trim();
            expect(id).toMatch(/^\d+$/);
            await expect(link).toHaveAttribute('href', `activity.htm?id=${id}`);
        }
    });

    // REQ-AO-004 — account type on activity.htm (AO-MIS-001: not on overview)
    test('AO_004 (REQ-AO-004) Verify account type', async ({ page }) => {
        const overview = new AccountPage(page);
        const activity = new ActivityPage(page);
        await waitForOverviewReady(overview);

        const { id } = await readOverviewRow(overview, 0);
        await overview.clickAccountNumber(id);
        await expect(page).toHaveURL(new RegExp(`/activity\\.htm.*id=${id}`));

        await expect(activity.accountId).not.toBeEmpty({ timeout: 15_000 });
        const typeText = (await activity.accountType.innerText()).trim();
        expect(accountTypes).toContain(typeText);
    });

    // REQ-AO-005
    test('AO_005 (REQ-AO-005) Verify account balance', async ({ page }) => {
        const overview = new AccountPage(page);
        await waitForOverviewReady(overview);

        const dataRowCount = await overview.accountDataRows().count();
        for (const index of sampleRowIndices(dataRowCount)) {
            const { balance, available } = await readOverviewRow(overview, index);
            expect(balance).toMatch(currencyPattern);
            expect(available).toMatch(currencyPattern);
        }
    });

    // REQ-AO-006
    test('AO_006 (REQ-AO-006) Verify total balance', async ({ page }) => {
        const overview = new AccountPage(page);
        await waitForOverviewReady(overview);

        const sumOfRows = await sumDisplayedAccountBalances(overview);
        const totalRow = overview.totalBalanceRow();
        await expect(totalRow).toBeVisible();
        await expect(totalRow.locator('a')).toHaveCount(0);

        const totalLabel = (await totalRow.locator('td').first().innerText()).trim();
        const totalBalanceText = (await totalRow.locator('td').nth(1).innerText()).trim();
        const totalAvailableCell = (await totalRow.locator('td').nth(2).innerText()).trim();

        expect(totalLabel).toBe(totalRowLabel);
        expect(totalBalanceText).toMatch(currencyPattern);
        expect(totalAvailableCell.trim()).toBe('');

        const displayedTotal = parseUsdAmount(totalBalanceText);
        expect(Math.abs(displayedTotal - sumOfRows)).toBeLessThan(0.01);

        await expect(overview.tableFootnote()).toContainText(balanceFootnote);
    });

    // REQ-AO-007
    test('AO_007 (REQ-AO-007) Click account number and verify account details', async ({ page }) => {
        const overview = new AccountPage(page);
        const activity = new ActivityPage(page);
        await waitForOverviewReady(overview);

        const { id } = await readOverviewRow(overview, 0);
        await overview.clickAccountNumber(id);

        await expect(page).toHaveURL(new RegExp(`/activity\\.htm.*id=${id}`));
        await expect(activity.accountDetailsRegion).toBeVisible();
        await expect(activity.accountDetailsHeading).toHaveText(accountDetailsHeading);
        await expect(activity.accountId).not.toBeEmpty({ timeout: 15_000 });
        await expect(activity.accountId).toHaveText(id);
    });

    // REQ-AO-008 — opens a new account in this test (does not rely on ONA spec)
    test('AO_008 (REQ-AO-008) Verify newly opened account appears in Accounts Overview', async ({ page }) => {
        const newAccountNumber = await openNewAccountInTest(page);

        const overview = new AccountPage(page);
        await overview.openAccountsOverview();
        await overview.verifyAccountsOverviewDisplayed();
        await waitForOverviewReady(overview);

        const link = overview.accountOverviewLink(newAccountNumber);
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', `activity.htm?id=${newAccountNumber}`);
    });

    // REQ-AO-009
    test('AO_009 (REQ-AO-009) Verify account details page', async ({ page }) => {
        const overview = new AccountPage(page);
        const activity = new ActivityPage(page);
        await waitForOverviewReady(overview);

        const overviewRow = await readOverviewRow(overview, 0);
        await overview.clickAccountNumber(overviewRow.id);
        await expect(page).toHaveURL(new RegExp(`/activity\\.htm.*id=${overviewRow.id}`));

        await expect(activity.accountId).not.toBeEmpty({ timeout: 15_000 });
        await expect(activity.accountId).toHaveText(overviewRow.id);
        await expect(activity.accountType).not.toBeEmpty();
        expect(accountTypes).toContain((await activity.accountType.innerText()).trim());

        const detailsBalance = (await activity.balance.innerText()).trim();
        const detailsAvailable = (await activity.availableBalance.innerText()).trim();
        expect(detailsBalance).toMatch(currencyPattern);
        expect(detailsAvailable).toMatch(currencyPattern);
        expect(detailsBalance).toBe(overviewRow.balance);
        expect(detailsAvailable).toBe(overviewRow.available);

        await expect(activity.accountActivityHeading).toHaveText(accountActivityHeading);
        if (await activity.noTransactionsMessage.isVisible()) {
            await expect(activity.noTransactionsMessage).toHaveText(noTransactionsMessage);
        }
    });

    // REQ-AO-010 — session helper only; aligns with TC-LOG-02 / AO-MIS-004
    test('AO_010 (REQ-AO-010) Accounts Overview accessible after successful login', async ({ page }) => {
        const overview = new AccountPage(page);
        const home = new HomePage(page);

        await overview.verifyAccountsOverviewDisplayed();
        await expect(overview.accountsOverviewHeading).toHaveText(heading);
        await expect(home.customerLoginHeading).toBeHidden();
    });

    // REQ-AO-011 — not verified on public demo (see requirements doc)
    test.skip('AO_011 (REQ-AO-011) Verify empty account behavior', async () => {
        // Zero-account signed-in state not confirmed for the saved customer workflow.
    });
});