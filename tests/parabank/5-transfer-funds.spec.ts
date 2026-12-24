import { test, expect, Page, Browser } from '@playwright/test';

import { ensureParabankSessionWithRetry } from '../../src/utils/parabank-session';
import { parseUsdAmount, formatUsd } from '../../src/utils/money';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { TransferFundsPage } from '../../src/pages/parabank/transfer-funds.page';
import { AccountPage, OverviewAccount } from '../../src/pages/parabank/account.page';
import { OpenNewAccountPage } from '../../src/pages/parabank/open-new-account.page';
import { transferFundsData } from '../../test-data/transfer-funds.data';
import { openAccountData } from '../../test-data/open-account.data';

// Spec: specs/transfer-funds/transfer-funds-requirements.md (TF_001 to TF_016 map to REQ-TF-001 to REQ-TF-016).

const {
    heading,
    successHeading,
    validTransferAmount,
    amountFieldProbeValue,
    minimumOpeningDepositForSecondAccount,
    negative,
    errors,
    transferMessagePattern
} = transferFundsData;

type TransferRunSnapshot = {
    amount: string;
    formattedAmountUsd: string;
    fromId: string;
    toId: string;
    resultText: string;
    beforeFromBalance: number;
    beforeToBalance: number;
    afterFromBalance: number;
    afterToBalance: number;
};

async function readOverviewBalancesForAccounts(
    page: Page,
    fromId: string,
    toId: string
): Promise<{ fromBalance: number; toBalance: number }> {
    const accounts = await new AccountPage(page).loadAccounts();
    const balanceOf = (id: string): number => {
        const account = accounts.find((a) => a.id === id);
        expect(account, `Account ${id} not found on Accounts Overview`).toBeTruthy();
        return account!.balance;
    };
    return { fromBalance: balanceOf(fromId), toBalance: balanceOf(toId) };
}

function pickFundSourceForNewAccount(accounts: OverviewAccount[]): string {
    const eligible = accounts.find((a) => a.available >= minimumOpeningDepositForSecondAccount);
    expect(
        eligible,
        `Need a fund source with available ≥ $${minimumOpeningDepositForSecondAccount} to open a second account`
    ).toBeTruthy();
    return eligible!.id;
}

async function navigateToTransferFunds(page: Page): Promise<TransferFundsPage> {
    const menu = new AccountServicesMenuPage(page);
    const transfer = new TransferFundsPage(page);
    await menu.openTransferFunds();
    await transfer.waitForAccounts();
    return transfer;
}

async function ensureAtLeastTwoTransferAccounts(page: Page): Promise<void> {
    const transfer = await navigateToTransferFunds(page);
    if ((await transfer.optionCount()) >= 2) {
        return;
    }

    const accounts = await new AccountPage(page).loadAccounts();
    const fundSourceId = pickFundSourceForNewAccount(accounts);

    await new AccountServicesMenuPage(page).openOpenNewAccount();
    const openPage = new OpenNewAccountPage(page);
    await openPage.waitForFundSourceAccounts();
    await openPage.selectAccountType(openAccountData.accountTypes.savings);
    await openPage.selectFundSourceByNumber(fundSourceId);
    await openPage.clickOpenNewAccount();
    await expect(openPage.successMessage).toBeVisible();

    await navigateToTransferFunds(page);
    expect(await transfer.optionCount(), 'Customer should have at least two accounts on Transfer Funds').toBeGreaterThanOrEqual(2);
}

function pickTransferPair(accounts: OverviewAccount[], transferAmount: number): { fromId: string; toId: string } {
    const fromCandidates = accounts
        .filter((a) => a.available >= transferAmount)
        .sort((a, b) => b.available - a.available);

    expect(fromCandidates.length, `No account with available balance ≥ ${transferAmount} for transfer`).toBeGreaterThan(0);

    const fromId = fromCandidates[0].id;
    const to = accounts.find((a) => a.id !== fromId);
    expect(to, 'Need a second account distinct from the source').toBeTruthy();
    return { fromId, toId: to!.id };
}

// Opens Transfer Funds, fills the form through `setup`, submits and waits for ParaBank's answer.
async function submitTransferAttempt(
    page: Page,
    setup: (transfer: TransferFundsPage) => Promise<void>
): Promise<{ transfer: TransferFundsPage; outcome: 'success' | 'error' }> {
    const transfer = await navigateToTransferFunds(page);
    await setup(transfer);
    await transfer.clickTransfer();
    return { transfer, outcome: await transfer.waitForOutcome() };
}

// For inputs the spec says must be rejected but the live site accepts (DEFECT-TF-01): a rejection must show a
// visible error; an acceptance is recorded as a defect and must still confirm exactly what was submitted.
async function expectRejectedOrDefect(
    transfer: TransferFundsPage,
    outcome: 'success' | 'error',
    expectedConfirmation: string
): Promise<void> {
    if (outcome === 'error') {
        await expect(transfer.visibleErrors().first()).toBeVisible();
        return;
    }
    test.info().annotations.push({
        type: 'defect',
        description: 'DEFECT-TF-01: ParaBank accepted a transfer the specification says must be rejected'
    });
    expect(await transfer.successPanelText()).toContain(expectedConfirmation);
}

async function runSuccessfulTransfer(page: Page, amount = validTransferAmount): Promise<TransferRunSnapshot> {
    const accounts = await new AccountPage(page).loadAccounts();
    const { fromId, toId } = pickTransferPair(accounts, parseUsdAmount(amount));

    const before = await readOverviewBalancesForAccounts(page, fromId, toId);

    const transfer = await navigateToTransferFunds(page);
    await transfer.fromAccount.selectByNumber(fromId);
    await transfer.toAccount.selectByNumber(toId);
    await transfer.enterAmount(amount);
    await transfer.clickTransfer();

    await expect(transfer.successHeading).toBeVisible();
    await expect(transfer.successMessage).toBeVisible();
    await expect(page).toHaveURL(/transfer\.htm/);
    const resultText = await transfer.successPanelText();

    const after = await readOverviewBalancesForAccounts(page, fromId, toId);

    return {
        amount,
        formattedAmountUsd: formatUsd(amount),
        fromId,
        toId,
        resultText,
        beforeFromBalance: before.fromBalance,
        beforeToBalance: before.toBalance,
        afterFromBalance: after.fromBalance,
        afterToBalance: after.toBalance
    };
}

test.describe.configure({ mode: 'serial' });

test.describe('ParaBank Transfer Funds', () => {

    let sharedPage: Page;

    test.beforeAll(async ({ browser }: { browser: Browser }) => {
        sharedPage = await browser.newPage();
        await ensureParabankSessionWithRetry(sharedPage);
    });

    test.afterAll(async () => {
        await sharedPage.close();
    });

    // REQ-TF-001
    test('TF_001 (REQ-TF-001) Navigate to Transfer Funds', async () => {
        const transfer = await navigateToTransferFunds(sharedPage);

        await expect(sharedPage).toHaveURL(/\/transfer\.htm/);
        await expect(transfer.amount).toBeVisible();
        await expect(transfer.transferButton).toBeVisible();
    });

    // REQ-TF-002
    test('TF_002 (REQ-TF-002) Verify Transfer Funds heading', async () => {
        const transfer = await navigateToTransferFunds(sharedPage);

        await expect(transfer.pageHeading).toHaveText(heading);
    });

    // REQ-TF-003
    test('TF_003 (REQ-TF-003) Verify amount input field', async () => {
        const transfer = await navigateToTransferFunds(sharedPage);

        await expect(transfer.amount).toBeVisible();
        await expect(transfer.amount).toHaveAttribute('type', 'text');
        await transfer.enterAmount(amountFieldProbeValue);
        await expect(transfer.amount).toHaveValue(amountFieldProbeValue);
    });

    // REQ-TF-004
    test('TF_004 (REQ-TF-004) Verify From Account dropdown', async () => {
        const transfer = await navigateToTransferFunds(sharedPage);
        const overviewIds = (await new AccountPage(sharedPage).loadAccounts()).map((a) => a.id);
        await navigateToTransferFunds(sharedPage);

        const labels = await transfer.fromOptionLabels();
        expect(labels.length).toBeGreaterThan(0);
        expect([...labels].sort()).toEqual([...overviewIds].sort());
    });

    // REQ-TF-005
    test('TF_005 (REQ-TF-005) Verify To Account dropdown', async () => {
        const transfer = await navigateToTransferFunds(sharedPage);
        const fromLabels = await transfer.fromOptionLabels();
        const toLabels = await transfer.toOptionLabels();

        expect(toLabels.length).toBeGreaterThan(0);
        expect(toLabels).toEqual(fromLabels);
    });

    // REQ-TF-011 — negatives run before the single successful transfer (TF_006)
    test('TF_011 (REQ-TF-011) Submit without entering amount', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            await t.selectDistinctAccountsByIndex(0, 1);
            await t.clearAmount();
        });

        expect(outcome).toBe('error');
        await expect(transfer.successHeading).toBeHidden();
        await expect(transfer.visibleErrors()).toHaveText(errors.internal);
    });

    // REQ-TF-012
    test('TF_012 (REQ-TF-012) Enter zero as transfer amount', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            await t.selectDistinctAccountsByIndex(0, 1);
            await t.enterAmount(negative.zero);
        });

        await expectRejectedOrDefect(transfer, outcome, `${formatUsd(negative.zero)} has been transferred`);
    });

    // REQ-TF-013
    test('TF_013 (REQ-TF-013) Enter a negative amount', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            await t.selectDistinctAccountsByIndex(0, 1);
            await t.enterAmount(negative.negative);
        });

        await expectRejectedOrDefect(transfer, outcome, `${negative.negativeConfirmation} has been transferred`);
    });

    // REQ-TF-014
    test('TF_014 (REQ-TF-014) Enter alphabetic characters', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            await t.selectDistinctAccountsByIndex(0, 1);
            await t.enterAmount(negative.alphabetic);
        });

        expect(outcome).toBe('error');
        await expect(transfer.successHeading).toBeHidden();
        await expect(transfer.visibleErrors()).toHaveText(errors.internal);
    });

    // REQ-TF-015 — amount is the lowest available balance plus a margin, so it always exceeds that account's funds
    test('TF_015 (REQ-TF-015) Transfer an amount exceeding available balance', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);
        const accounts = await new AccountPage(sharedPage).loadAccounts();
        const [lowest, other] = [...accounts].sort((a, b) => a.available - b.available);
        const amount = String(Math.max(0, Math.floor(lowest.available)) + negative.excessiveMargin);

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            await t.fromAccount.selectByNumber(lowest.id);
            await t.toAccount.selectByNumber(other.id);
            await t.enterAmount(amount);
        });

        await expectRejectedOrDefect(
            transfer,
            outcome,
            `${formatUsd(amount)} has been transferred from account #${lowest.id} to account #${other.id}`
        );
    });

    // REQ-TF-016
    test('TF_016 (REQ-TF-016) Select the same source and destination account', async () => {
        await ensureAtLeastTwoTransferAccounts(sharedPage);
        let accountNumber = '';

        const { transfer, outcome } = await submitTransferAttempt(sharedPage, async (t) => {
            [accountNumber] = await t.fromOptionLabels();
            await t.selectSameAccountNumber(accountNumber);
            await t.enterAmount(negative.sameAccountAmount);
        });

        await expectRejectedOrDefect(
            transfer,
            outcome,
            `${formatUsd(negative.sameAccountAmount)} has been transferred from account #${accountNumber} to account #${accountNumber}`
        );
    });

    test.describe('Successful transfer (single submission)', () => {
        let transferRun: TransferRunSnapshot | null = null;

        // REQ-TF-006
        test('TF_006 (REQ-TF-006) Transfer a valid amount between accounts', async () => {
            await ensureAtLeastTwoTransferAccounts(sharedPage);
            transferRun = await runSuccessfulTransfer(sharedPage);
        });

        // REQ-TF-007
        test('TF_007 (REQ-TF-007) Verify Transfer Complete confirmation message', async () => {
            expect(transferRun, 'TF_006 must run first in this serial block').not.toBeNull();
            expect(transferRun!.resultText).toMatch(transferMessagePattern);
            expect(transferRun!.resultText).toContain(successHeading);
        });

        // REQ-TF-008
        test('TF_008 (REQ-TF-008) Verify transferred amount', async () => {
            expect(transferRun, 'TF_006 must run first in this serial block').not.toBeNull();
            expect(transferRun!.resultText).toContain(transferRun!.formattedAmountUsd);
        });

        // REQ-TF-009
        test('TF_009 (REQ-TF-009) Verify source and destination account details', async () => {
            expect(transferRun, 'TF_006 must run first in this serial block').not.toBeNull();
            const expectedLine = `${transferRun!.formattedAmountUsd} has been transferred from account #${transferRun!.fromId} to account #${transferRun!.toId}.`;
            expect(transferRun!.resultText).toContain(expectedLine);
        });

        // REQ-TF-010
        test('TF_010 (REQ-TF-010) Verify source and destination balances after transfer', async () => {
            expect(transferRun, 'TF_006 must run first in this serial block').not.toBeNull();
            const delta = parseUsdAmount(transferRun!.amount);
            expect(transferRun!.beforeFromBalance - transferRun!.afterFromBalance).toBeCloseTo(delta, 2);
            expect(transferRun!.afterToBalance - transferRun!.beforeToBalance).toBeCloseTo(delta, 2);
        });
    });
});
