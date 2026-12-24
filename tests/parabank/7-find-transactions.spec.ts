import { test, expect, Page, Browser } from '@playwright/test';

import { ensureParabankSessionWithRetry } from '../../src/utils/parabank-session';
import { parseUsdAmount } from '../../src/utils/money';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { FindTransactionsPage } from '../../src/pages/parabank/find-transactions.page';
import { AccountPage, OverviewAccount } from '../../src/pages/parabank/account.page';
import { ActivityPage } from '../../src/pages/parabank/activity.page';
import { BillPayPage } from '../../src/pages/parabank/bill-pay.page';
import { findTransactionsData } from '../../test-data/find-transactions.data';
import { buildValidPayee } from '../../test-data/bill-pay.data';

// Spec: specs/find-transactions/find-transactions-requirements.md (FT_001 to FT_016 map to REQ-FT-001 to REQ-FT-016).

const { formHeading, detailHeading, seedPaymentAmount, negative, errors } = findTransactionsData;

type ActivityTransaction = {
    transactionId: string;
    description: string;
    date: string;
    debit: string;
    credit: string;
};

type ActivitySnapshot = {
    accountId: string;
    transactions: ActivityTransaction[];
    primary: ActivityTransaction;
};

function amountInputFromDebit(debitDisplay: string): string {
    const value = parseUsdAmount(debitDisplay);
    if (value === 0) {
        return '';
    }
    return value % 1 === 0 ? String(value) : value.toFixed(2);
}

function pickPrimary(transactions: ActivityTransaction[]): ActivityTransaction {
    return transactions.find((t) => parseUsdAmount(t.debit) > 0) ?? transactions[0];
}

async function readActivityTransactions(page: Page, expectedRowCount: number): Promise<ActivityTransaction[]> {
    const activity = new ActivityPage(page);
    await expect(page).toHaveURL(/activity\.htm/);
    await expect(activity.accountActivityHeading).toBeVisible();
    // ParaBank shows "No transactions found." until the transactions request returns, so wait for the rows it returned.
    await expect(activity.transactionRows).toHaveCount(expectedRowCount);

    const transactions: ActivityTransaction[] = [];
    const rows = activity.transactionRows;
    for (let i = 0; i < (await rows.count()); i++) {
        const cells = rows.nth(i).locator('td');
        const link = cells.nth(1).locator('a').first();
        const idMatch = (await link.getAttribute('href'))?.match(/id=(\d+)/);
        if (!idMatch) {
            continue;
        }
        transactions.push({
            transactionId: idMatch[1],
            description: (await link.innerText()).trim(),
            date: (await cells.nth(0).innerText()).trim(),
            debit: (await cells.nth(2).innerText()).trim(),
            credit: (await cells.nth(3).innerText()).trim()
        });
    }
    return transactions;
}

async function openActivityForAccount(page: Page, accountId: string): Promise<ActivityTransaction[]> {
    const overview = new AccountPage(page);
    await overview.openAccountsOverview();
    await overview.waitForAccountLinks();
    const [response] = await Promise.all([
        page.waitForResponse((r) => /\/accounts\/\d+\/transactions\/month\/All\/type\/All/.test(r.url())),
        overview.clickAccountNumber(accountId)
    ]);
    return readActivityTransactions(page, (await response.json()).length);
}

// Precondition only: pays a small bill so the customer has at least one transaction to search for.
async function seedBillPayment(page: Page, accounts: OverviewAccount[]): Promise<string> {
    const funded = accounts
        .filter((a) => a.available >= parseUsdAmount(seedPaymentAmount))
        .sort((a, b) => b.available - a.available);
    expect(funded.length, 'No funded account to seed a payment for Find Transactions').toBeGreaterThan(0);

    const bill = new BillPayPage(page);
    await new AccountServicesMenuPage(page).openBillPay();
    await bill.waitForFromAccount();
    await bill.fillFromPayeeFields(buildValidPayee({ amount: seedPaymentAmount }));
    await bill.selectFromAccountByNumber(funded[0].id);
    await bill.clickSendPayment();
    await expect(bill.successHeading).toBeVisible();
    return funded[0].id;
}

async function ensureActivitySnapshot(page: Page): Promise<ActivitySnapshot> {
    const accounts = await new AccountPage(page).loadAccounts();

    for (const account of accounts) {
        const transactions = await openActivityForAccount(page, account.id);
        if (transactions.length > 0) {
            return { accountId: account.id, transactions, primary: pickPrimary(transactions) };
        }
    }

    const accountId = await seedBillPayment(page, accounts);
    const transactions = await openActivityForAccount(page, accountId);
    expect(transactions.length, 'Activity should list at least one transaction after the seed payment').toBeGreaterThan(0);
    return { accountId, transactions, primary: pickPrimary(transactions) };
}

async function navigateToFindTransactions(page: Page): Promise<FindTransactionsPage> {
    const find = new FindTransactionsPage(page);
    await new AccountServicesMenuPage(page).openFindTransactions();
    await find.waitForAccountDropdown();
    return find;
}

async function expectResultRowMatches(
    find: FindTransactionsPage,
    criterion: 'id' | 'amount',
    expected: ActivityTransaction
): Promise<void> {
    const row = find.resultBodyRows().first();
    const cells = row.locator('td');
    await expect(cells.nth(0)).toHaveText(expected.date);
    await expect(cells.nth(1).locator('a')).toHaveText(expected.description);
    await expect(cells.nth(1).locator('a')).toHaveAttribute('href', new RegExp(`id=${expected.transactionId}$`));
    if (criterion === 'amount') {
        await expect(cells.nth(2)).toHaveText(expected.debit);
    }
}

async function expectEveryResultOnDate(find: FindTransactionsPage, date: string): Promise<void> {
    await expect(find.resultBodyRows().first()).toBeVisible();
    const dates = await find.resultBodyRows().locator('td:first-child').allInnerTexts();
    expect(dates.length).toBeGreaterThan(0);
    for (const shown of dates) {
        expect(shown.trim()).toBe(date);
    }
}

test.describe.configure({ mode: 'serial' });

test.describe('ParaBank Find Transactions', () => {
    let sharedPage: Page;
    let snapshot: ActivitySnapshot;

    test.beforeAll(async ({ browser }: { browser: Browser }) => {
        sharedPage = await browser.newPage();
        await ensureParabankSessionWithRetry(sharedPage);
        snapshot = await ensureActivitySnapshot(sharedPage);
    });

    test.afterAll(async () => {
        await sharedPage.close();
    });

    // REQ-FT-001
    test('FT_001 (REQ-FT-001) Navigate to Find Transactions', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await expect(sharedPage).toHaveURL(/findtrans\.htm/);
        await expect(find.accountDropdown).toBeVisible();
        await expect(find.transactionId).toBeVisible();
        await expect(find.findByIdButton).toBeVisible();
        await expect(find.findByDateButton).toBeVisible();
        await expect(find.findByDateRangeButton).toBeVisible();
        await expect(find.findByAmountButton).toBeVisible();
    });

    // REQ-FT-002
    test('FT_002 (REQ-FT-002) Verify Find Transactions heading', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await expect(find.pageHeading).toHaveText(formHeading);
    });

    // REQ-FT-003
    test('FT_003 (REQ-FT-003) Verify account dropdown', async () => {
        const overviewIds = (await new AccountPage(sharedPage).loadAccounts()).map((a) => a.id);
        const find = await navigateToFindTransactions(sharedPage);

        expect([...(await find.accountOptionLabels())].sort()).toEqual([...overviewIds].sort());
    });

    // REQ-FT-004
    test('FT_004 (REQ-FT-004) Search transaction using transaction ID', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId, primary } = snapshot;

        await find.searchByTransactionId(accountId, primary.transactionId);

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows()).toHaveCount(1);
        await expectResultRowMatches(find, 'id', primary);
    });

    // REQ-FT-005
    test('FT_005 (REQ-FT-005) Search transaction using transaction date', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId, primary } = snapshot;

        await find.searchByDate(accountId, primary.date);

        expect(await find.waitForOutcome()).toBe('results');
        await expectEveryResultOnDate(find, primary.date);
    });

    // REQ-FT-006
    test('FT_006 (REQ-FT-006) Search transactions using date range', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId, primary } = snapshot;

        await find.searchByDateRange(accountId, primary.date, primary.date);

        expect(await find.waitForOutcome()).toBe('results');
        await expectEveryResultOnDate(find, primary.date);
    });

    // REQ-FT-007
    test('FT_007 (REQ-FT-007) Search transaction using amount', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId, primary } = snapshot;
        const amountInput = amountInputFromDebit(primary.debit);
        test.skip(!amountInput, 'Primary activity row has no debit amount to search by');

        await find.searchByAmount(accountId, amountInput);

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows().first()).toBeVisible();
        await expectResultRowMatches(find, 'amount', primary);
    });

    // REQ-FT-008
    test('FT_008 (REQ-FT-008) Verify transaction details', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId, primary } = snapshot;

        await find.searchByTransactionId(accountId, primary.transactionId);
        expect(await find.waitForOutcome()).toBe('results');
        await find.clickFirstResultTransactionLink();

        await expect(sharedPage).toHaveURL(new RegExp(`/transaction\\.htm\\?id=${primary.transactionId}`));
        await expect(find.transactionDetailHeading).toHaveText(detailHeading);
        await expect(find.rightPanel).toContainText(primary.transactionId);
        await expect(find.rightPanel).toContainText(primary.date);
        await expect(find.rightPanel).toContainText(primary.description);
        if (primary.debit) {
            await expect(find.rightPanel).toContainText(primary.debit);
        }
    });

    // REQ-FT-009
    test('FT_009 (REQ-FT-009) Verify transactions belong to the selected account', async () => {
        const activityIds = new Set(snapshot.transactions.map((t) => t.transactionId));
        const find = await navigateToFindTransactions(sharedPage);

        await find.searchByDate(snapshot.accountId, snapshot.primary.date);
        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows().first()).toBeVisible();

        const hrefs = await find.resultBodyRows().locator('td:nth-child(2) a').evaluateAll((links) =>
            links.map((link) => link.getAttribute('href') ?? '')
        );
        expect(hrefs.length).toBeGreaterThan(0);
        for (const href of hrefs) {
            const id = href.match(/id=(\d+)/)?.[1];
            expect(id, `Result link "${href}" should carry a transaction id`).toBeTruthy();
            expect(activityIds.has(id!), `Transaction ${id} should exist on the account activity`).toBe(true);
        }
    });

    // REQ-FT-010
    test('FT_010 (REQ-FT-010) Search using invalid transaction ID', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId } = snapshot;

        await test.step('Empty transaction ID shows a validation error', async () => {
            await find.searchByTransactionId(accountId, '');
            expect(await find.waitForOutcome()).toBe('error');
            await expect(find.visibleErrors()).toHaveText(errors.invalidTransactionId);
            await expect(find.resultsHeading).toBeHidden();
        });

        await test.step('Non-numeric transaction ID shows a validation error', async () => {
            await navigateToFindTransactions(sharedPage);
            await find.searchByTransactionId(accountId, negative.nonNumericTransactionId);
            expect(await find.waitForOutcome()).toBe('error');
            await expect(find.visibleErrors()).toHaveText(errors.invalidTransactionId);
        });

        await test.step('Unknown numeric transaction ID returns no rows', async () => {
            await navigateToFindTransactions(sharedPage);
            await find.searchByTransactionId(accountId, negative.unknownTransactionId);
            expect(await find.waitForOutcome()).toBe('results');
            await expect(find.resultBodyRows()).toHaveCount(0);
        });
    });

    // REQ-FT-011
    test('FT_011 (REQ-FT-011) Search using a date with no transactions', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await find.searchByDate(snapshot.accountId, negative.dateWithNoTransactions);

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows()).toHaveCount(0);
    });

    // REQ-FT-012 — ParaBank does not validate the order of the range; it returns an empty result
    test('FT_012 (REQ-FT-012) Search using an invalid date range', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await find.searchByDateRange(snapshot.accountId, negative.invalidRangeFrom, negative.invalidRangeTo);

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows()).toHaveCount(0);
        await expect(find.visibleErrors()).toHaveCount(0);
    });

    // REQ-FT-013
    test('FT_013 (REQ-FT-013) Search using an amount with no matching transaction', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await find.searchByAmount(snapshot.accountId, negative.amountNoMatch);

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows()).toHaveCount(0);
    });

    // REQ-FT-014 — the account dropdown has no empty option, so the first account is always selected (FT-MIS-002)
    test('FT_014 (REQ-FT-014) Search without selecting an account', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        expect(await find.hasEmptyAccountOption()).toBe(false);
        await expect(find.accountDropdown).toHaveValue((await find.accountOptionLabels())[0]);
        await find.fillTransactionId(negative.unknownTransactionId);
        await find.clickFindById();

        expect(await find.waitForOutcome()).toBe('results');
        await expect(find.resultBodyRows()).toHaveCount(0);
    });

    // REQ-FT-015
    test('FT_015 (REQ-FT-015) Search using an invalid amount format', async () => {
        const find = await navigateToFindTransactions(sharedPage);
        const { accountId } = snapshot;

        await test.step('Non-numeric amount shows a validation error', async () => {
            await find.searchByAmount(accountId, negative.invalidAmount);
            expect(await find.waitForOutcome()).toBe('error');
            await expect(find.visibleErrors()).toHaveText(errors.invalidAmount);
            await expect(find.pageHeading).toBeVisible();
        });

        await test.step('Empty amount shows the same validation error', async () => {
            await navigateToFindTransactions(sharedPage);
            await find.searchByAmount(accountId, '');
            expect(await find.waitForOutcome()).toBe('error');
            await expect(find.visibleErrors()).toHaveText(errors.invalidAmount);
        });
    });

    // REQ-FT-016
    test('FT_016 (REQ-FT-016) Search using an empty transaction date', async () => {
        const find = await navigateToFindTransactions(sharedPage);

        await find.searchByDate(snapshot.accountId, '');

        expect(await find.waitForOutcome()).toBe('error');
        await expect(find.visibleErrors()).toHaveText(errors.invalidDateFormat);
        await expect(find.resultsHeading).toBeHidden();
    });
});
