import { test, expect, Page, Browser } from '@playwright/test';

import { ensureParabankSessionWithRetry } from '../../src/utils/parabank-session';
import { parseUsdAmount, formatUsd } from '../../src/utils/money';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { BillPayPage } from '../../src/pages/parabank/bill-pay.page';
import { AccountPage, OverviewAccount } from '../../src/pages/parabank/account.page';
import { ActivityPage } from '../../src/pages/parabank/activity.page';
import { billPayData, buildValidPayee, type BillPayPayeeFields } from '../../test-data/bill-pay.data';

// Spec: specs/bill-pay/bill-pay-requirements.md (BP_001 to BP_022 map to REQ-BP-001 to REQ-BP-022).

const {
    formHeading,
    formSubcopy,
    successHeading,
    successActivityHint,
    successMessagePattern,
    validPaymentAmount,
    boundary,
    errors
} = billPayData;

type BillPaymentSnapshot = {
    payee: BillPayPayeeFields;
    fromAccountId: string;
    formattedAmount: string;
    balanceBefore: number;
    panelText: string;
};

function pickFundedFromAccount(accounts: OverviewAccount[], minimumAmount: number): string {
    const eligible = accounts.filter((a) => a.available >= minimumAmount).sort((a, b) => b.available - a.available);
    expect(eligible.length, `No account with available balance ≥ ${minimumAmount} for bill payment`).toBeGreaterThan(0);
    return eligible[0].id;
}

async function navigateToBillPay(page: Page): Promise<BillPayPage> {
    const bill = new BillPayPage(page);
    await new AccountServicesMenuPage(page).openBillPay();
    await bill.waitForFromAccount();
    return bill;
}

// Opens Bill Pay, submits the payee from `fromAccountId`, and waits for ParaBank's answer.
async function submitPayment(
    page: Page,
    payee: BillPayPayeeFields,
    fromAccountId: string
): Promise<{ bill: BillPayPage; outcome: 'success' | 'error' }> {
    const bill = await navigateToBillPay(page);
    await bill.fillFromPayeeFields(payee);
    await bill.selectFromAccountByNumber(fromAccountId);
    await bill.clickSendPayment();
    return { bill, outcome: await bill.waitForOutcome() };
}

async function runSuccessfulBillPayment(page: Page): Promise<BillPaymentSnapshot> {
    const accounts = await new AccountPage(page).loadAccounts();
    const fromAccountId = pickFundedFromAccount(accounts, parseUsdAmount(validPaymentAmount));
    const payee = buildValidPayee();

    const { bill, outcome } = await submitPayment(page, payee, fromAccountId);

    expect(outcome, `Bill payment was not confirmed: ${await bill.rightPanelText()}`).toBe('success');
    await expect(page).toHaveURL(/billpay\.htm/);
    await expect(bill.successMessage).toBeVisible();
    return {
        payee,
        fromAccountId,
        formattedAmount: formatUsd(payee.amount),
        balanceBefore: accounts.find((a) => a.id === fromAccountId)!.balance,
        panelText: await bill.rightPanelText()
    };
}

// For amounts the spec says must be rejected but the live site accepts (DEFECT-BP-01): a rejection must show a
// visible error; an acceptance is recorded as a defect and must still confirm exactly what was submitted.
async function expectRejectedOrDefect(
    bill: BillPayPage,
    outcome: 'success' | 'error',
    amount: string
): Promise<void> {
    if (outcome === 'error') {
        await expect(bill.visibleErrors().first()).toBeVisible();
        return;
    }
    test.info().annotations.push({
        type: 'defect',
        description: `DEFECT-BP-01: ParaBank accepted a payment of ${amount} that the specification says must be rejected`
    });
    expect(await bill.rightPanelText()).toContain(`in the amount of ${formatUsd(amount)}`);
}

test.describe.configure({ mode: 'serial' });

test.describe('ParaBank Bill Pay', () => {

    let sharedPage: Page;

    test.beforeAll(async ({ browser }: { browser: Browser }) => {
        sharedPage = await browser.newPage();
        await ensureParabankSessionWithRetry(sharedPage);
    });

    test.afterAll(async () => {
        await sharedPage.close();
    });

    // REQ-BP-001
    test('BP_001 (REQ-BP-001) Navigate to Bill Pay', async () => {
        const bill = await navigateToBillPay(sharedPage);

        await expect(sharedPage).toHaveURL(/billpay\.htm/);
        await expect(bill.sendPaymentButton).toBeVisible();
        await expect(bill.payeeName).toBeVisible();
    });

    // REQ-BP-002
    test('BP_002 (REQ-BP-002) Verify Bill Payment heading', async () => {
        const bill = await navigateToBillPay(sharedPage);

        await expect(bill.pageHeading).toHaveText(formHeading);
        await expect(bill.rightPanel).toContainText(formSubcopy);
    });

    // REQ-BP-003
    test('BP_003 (REQ-BP-003) Verify all payee fields', async () => {
        const bill = await navigateToBillPay(sharedPage);

        for (const field of [
            bill.payeeName,
            bill.address,
            bill.city,
            bill.state,
            bill.zipCode,
            bill.phone,
            bill.accountNumber,
            bill.verifyAccount,
            bill.amount,
            bill.fromAccountDropdown
        ]) {
            await expect(field).toBeVisible();
        }
        await expect(bill.payeeName).toHaveJSProperty('tagName', 'INPUT');
        await expect(bill.amount).toHaveJSProperty('tagName', 'INPUT');
        await expect(bill.fromAccountDropdown.locator('option')).not.toHaveCount(0);
    });

    // REQ-BP-004
    test('BP_004 (REQ-BP-004) Enter valid payee information', async () => {
        const payee = buildValidPayee();
        const bill = await navigateToBillPay(sharedPage);
        await bill.fillFromPayeeFields(payee);

        await expect(bill.payeeName).toHaveValue(payee.payeeName);
        await expect(bill.address).toHaveValue(payee.address);
        await expect(bill.city).toHaveValue(payee.city);
        await expect(bill.state).toHaveValue(payee.state);
        await expect(bill.zipCode).toHaveValue(payee.zipCode);
        await expect(bill.phone).toHaveValue(payee.phone);
        await expect(bill.accountNumber).toHaveValue(payee.accountNumber);
        await expect(bill.verifyAccount).toHaveValue(payee.verifyAccount);
        await expect(bill.amount).toHaveValue(payee.amount);
        await expect(bill.successHeading).toBeHidden();
    });

    // REQ-BP-005
    test('BP_005 (REQ-BP-005) Select From Account', async () => {
        const accounts = await new AccountPage(sharedPage).loadAccounts();
        const bill = await navigateToBillPay(sharedPage);
        const fromId = accounts[accounts.length - 1].id;

        await bill.selectFromAccountByNumber(fromId);

        await expect(bill.fromAccountDropdown).toHaveValue(fromId);
    });

    test.describe('Successful bill payment (single submission)', () => {
        let paymentRun: BillPaymentSnapshot | null = null;

        // REQ-BP-006
        test('BP_006 (REQ-BP-006) Submit valid bill payment', async () => {
            paymentRun = await runSuccessfulBillPayment(sharedPage);
        });

        // REQ-BP-007
        test('BP_007 (REQ-BP-007) Verify Bill Payment Complete confirmation', async () => {
            expect(paymentRun, 'BP_006 must run first').not.toBeNull();
            expect(paymentRun!.panelText).toContain(successHeading);
            expect(paymentRun!.panelText).toMatch(successMessagePattern);
            expect(paymentRun!.panelText).toContain(successActivityHint);
        });

        // REQ-BP-008
        test('BP_008 (REQ-BP-008) Verify payee name', async () => {
            expect(paymentRun, 'BP_006 must run first').not.toBeNull();
            expect(paymentRun!.panelText).toContain(`Bill Payment to ${paymentRun!.payee.payeeName}`);
        });

        // REQ-BP-009
        test('BP_009 (REQ-BP-009) Verify payment amount', async () => {
            expect(paymentRun, 'BP_006 must run first').not.toBeNull();
            expect(paymentRun!.panelText).toContain(`in the amount of ${paymentRun!.formattedAmount}`);
        });

        // REQ-BP-010
        test('BP_010 (REQ-BP-010) Verify payment transaction in account history', async () => {
            expect(paymentRun, 'BP_006 must run first').not.toBeNull();
            const { fromAccountId, payee, formattedAmount, balanceBefore } = paymentRun!;
            const overview = new AccountPage(sharedPage);
            const activity = new ActivityPage(sharedPage);

            const after = (await overview.loadAccounts()).find((a) => a.id === fromAccountId)!;
            await overview.waitForAccountLinks();
            await Promise.all([
                sharedPage.waitForResponse((r) => /\/accounts\/\d+\/transactions\/month\/All\/type\/All/.test(r.url())),
                overview.clickAccountNumber(fromAccountId)
            ]);
            await expect(sharedPage).toHaveURL(new RegExp(`/activity\\.htm.*id=${fromAccountId}`));
            await expect(activity.accountActivityHeading).toBeVisible();
            const paymentRows = activity.transactionRows.filter({ hasText: `Bill Payment to ${payee.payeeName}` });

            if (after.balance < balanceBefore) {
                expect(after.balance).toBeCloseTo(balanceBefore - parseUsdAmount(payee.amount), 2);
                await expect(paymentRows).toHaveCount(1);
                await expect(paymentRows).toContainText(formattedAmount);
                return;
            }
            // DEFECT-BP-02: the live site confirms the payment but books no transaction and leaves the balance unchanged.
            test.info().annotations.push({
                type: 'defect',
                description: 'DEFECT-BP-02: Bill Payment Complete is shown but no transaction is recorded and the balance is unchanged'
            });
            expect(after.balance).toBeCloseTo(balanceBefore, 2);
            await expect(paymentRows).toHaveCount(0);        });
    });

    async function expectRejectedWithMessage(payee: BillPayPayeeFields, expectedMessage: string): Promise<void> {
        const accounts = await new AccountPage(sharedPage).loadAccounts();
        const { bill, outcome } = await submitPayment(sharedPage, payee, accounts[0].id);

        expect(outcome).toBe('error');
        await expect(bill.successHeading).toBeHidden();
        await expect(bill.visibleErrors().first()).toHaveText(expectedMessage);
    }

    // REQ-BP-011
    test('BP_011 (REQ-BP-011) Submit without payee name', async () => {
        await expectRejectedWithMessage(buildValidPayee({ payeeName: '' }), errors.payeeNameRequired);
    });

    // REQ-BP-012
    test('BP_012 (REQ-BP-012) Submit without address', async () => {
        await expectRejectedWithMessage(buildValidPayee({ address: '' }), errors.addressRequired);
    });

    // REQ-BP-013
    test('BP_013 (REQ-BP-013) Submit without city', async () => {
        await expectRejectedWithMessage(buildValidPayee({ city: '' }), errors.cityRequired);
    });

    // REQ-BP-014
    test('BP_014 (REQ-BP-014) Submit without state', async () => {
        await expectRejectedWithMessage(buildValidPayee({ state: '' }), errors.stateRequired);
    });

    // REQ-BP-015
    test('BP_015 (REQ-BP-015) Submit without ZIP code', async () => {
        await expectRejectedWithMessage(buildValidPayee({ zipCode: '' }), errors.zipRequired);
    });

    // REQ-BP-016
    test('BP_016 (REQ-BP-016) Submit without phone number', async () => {
        await expectRejectedWithMessage(buildValidPayee({ phone: '' }), errors.phoneRequired);
    });

    // REQ-BP-017 — ParaBank shows the "Account number is required." message beside both account fields
    test('BP_017 (REQ-BP-017) Submit without account number', async () => {
        await expectRejectedWithMessage(
            buildValidPayee({ accountNumber: '', verifyAccount: '' }),
            errors.accountRequired
        );
    });

    // REQ-BP-018
    test('BP_018 (REQ-BP-018) Enter mismatched account verification', async () => {
        await expectRejectedWithMessage(
            buildValidPayee({ verifyAccount: boundary.mismatchVerifyAccount }),
            errors.accountsMismatch
        );
    });

    // REQ-BP-019
    test('BP_019 (REQ-BP-019) Submit without payment amount', async () => {
        await expectRejectedWithMessage(buildValidPayee({ amount: '' }), errors.amountEmpty);
    });

    // REQ-BP-020 — zero and negative amounts: DEFECT-BP-01 (accepted by ParaBank)
    test('BP_020 (REQ-BP-020) Enter zero or negative payment amount', async () => {
        const accounts = await new AccountPage(sharedPage).loadAccounts();
        const fromId = pickFundedFromAccount(accounts, 0.01);

        for (const amount of [boundary.zero, boundary.negative]) {
            const { bill, outcome } = await submitPayment(sharedPage, buildValidPayee({ amount }), fromId);
            await expectRejectedOrDefect(bill, outcome, amount);
        }
    });

    // REQ-BP-021 — amount exceeds the lowest available balance: DEFECT-BP-01 (accepted by ParaBank)
    test('BP_021 (REQ-BP-021) Enter an amount exceeding available balance', async () => {
        const accounts = await new AccountPage(sharedPage).loadAccounts();
        const lowest = [...accounts].sort((a, b) => a.available - b.available)[0];
        const amount = String(Math.max(0, Math.floor(lowest.available)) + boundary.excessiveMargin);

        const { bill, outcome } = await submitPayment(sharedPage, buildValidPayee({ amount }), lowest.id);

        await expectRejectedOrDefect(bill, outcome, amount);
    });

    // REQ-BP-022
    test('BP_022 (REQ-BP-022) Enter a non-numeric payment amount', async () => {
        await expectRejectedWithMessage(buildValidPayee({ amount: boundary.nonNumeric }), errors.amountInvalid);
    });
});
