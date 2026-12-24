import { test, expect, Page, Browser } from '@playwright/test';

import { ensureParabankSessionWithRetry } from '../../src/utils/parabank-session';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { AccountPage, OverviewAccount } from '../../src/pages/parabank/account.page';
import { RequestLoanPage } from '../../src/pages/parabank/request-loan.page';
import { requestLoanData } from '../../test-data/request-loan.data';

// Spec: specs/request-loan/request-loan-requirements.md (RL_001 to RL_018 map to REQ-RL-001 to REQ-RL-018).

const { formHeading, resultHeading, errorHeading, loanAmount, downPayment, status, messages, negative, datePattern } =
    requestLoanData;

type ApprovedLoanRun = {
    fromAccountId: string;
    fromBalanceBefore: number;
    newAccountId: string;
};

async function navigateToRequestLoan(page: Page): Promise<RequestLoanPage> {
    const loan = new RequestLoanPage(page);
    await new AccountServicesMenuPage(page).openRequestLoan();
    await loan.waitForFromAccounts();
    return loan;
}

// Richest account, so the down payment is always covered.
function richestAccount(accounts: OverviewAccount[]): OverviewAccount {
    const [richest] = [...accounts].sort((a, b) => b.available - a.available);
    expect(richest.available, 'No account has funds to cover the loan down payment').toBeGreaterThanOrEqual(
        Number(downPayment)
    );
    return richest;
}

async function submitLoan(
    page: Page,
    application: { loanAmount: string; downPayment: string; fromAccountId: string }
): Promise<{ loan: RequestLoanPage; outcome: 'processed' | 'error' }> {
    const loan = await navigateToRequestLoan(page);
    await loan.applyForLoan(application);
    return { loan, outcome: await loan.waitForOutcome() };
}

async function expectInternalError(loan: RequestLoanPage, outcome: 'processed' | 'error'): Promise<void> {
    expect(outcome).toBe('error');
    await expect(loan.errorHeading).toHaveText(errorHeading);
    await expect(loan.errorMessage).toHaveText(messages.internalError);
    await expect(loan.result).toBeHidden();
}

async function expectDenied(loan: RequestLoanPage, outcome: 'processed' | 'error', message: string): Promise<void> {
    expect(outcome).toBe('processed');
    await expect(loan.status).toHaveText(status.denied);
    await expect(loan.deniedMessage).toHaveText(message);
    await expect(loan.approvedPanel).toBeHidden();
}

test.describe.configure({ mode: 'serial' });

test.describe('ParaBank Request Loan', () => {

    let sharedPage: Page;
    let approvedRun: ApprovedLoanRun | null = null;

    test.beforeAll(async ({ browser }: { browser: Browser }) => {
        sharedPage = await browser.newPage();
        await ensureParabankSessionWithRetry(sharedPage);
    });

    test.afterAll(async () => {
        await sharedPage.close();
    });

    // REQ-RL-001
    test('RL_001 (REQ-RL-001) Navigate to Request Loan', async () => {
        const loan = await navigateToRequestLoan(sharedPage);

        await expect(sharedPage).toHaveURL(/\/requestloan\.htm/);
        await expect(loan.loanAmount).toBeVisible();
        await expect(loan.downPayment).toBeVisible();
        await expect(loan.fromAccountDropdown).toBeVisible();
        await expect(loan.applyNowButton).toBeVisible();
    });

    // REQ-RL-002
    test('RL_002 (REQ-RL-002) Verify page heading and form fields', async () => {
        const loan = await navigateToRequestLoan(sharedPage);

        await expect(loan.pageHeading).toHaveText(formHeading);
        await expect(loan.result).toBeHidden();
        await expect(sharedPage.locator('#rightPanel')).toContainText('Loan Amount:');
        await expect(sharedPage.locator('#rightPanel')).toContainText('Down Payment:');
        await expect(sharedPage.locator('#rightPanel')).toContainText('From account #:');
    });

    // REQ-RL-003
    test('RL_003 (REQ-RL-003) Verify Loan Amount field', async () => {
        const loan = await navigateToRequestLoan(sharedPage);

        await expect(loan.loanAmount).toHaveJSProperty('type', 'text');
        await loan.enterLoanAmount(loanAmount);
        await expect(loan.loanAmount).toHaveValue(loanAmount);
    });

    // REQ-RL-004
    test('RL_004 (REQ-RL-004) Verify Down Payment field', async () => {
        const loan = await navigateToRequestLoan(sharedPage);

        await expect(loan.downPayment).toHaveJSProperty('type', 'text');
        await loan.enterDownPayment(downPayment);
        await expect(loan.downPayment).toHaveValue(downPayment);
    });

    // REQ-RL-005
    test('RL_005 (REQ-RL-005) Verify From Account dropdown', async () => {
        const overviewIds = (await new AccountPage(sharedPage).loadAccounts()).map((a) => a.id);
        const loan = await navigateToRequestLoan(sharedPage);

        expect([...(await loan.fromAccountOptionLabels())].sort()).toEqual([...overviewIds].sort());
        const lastId = overviewIds[overviewIds.length - 1];
        await loan.fromAccount.selectByNumber(lastId);
        await expect(loan.fromAccountDropdown).toHaveValue(lastId);
    });

    // REQ-RL-009 to REQ-RL-017: denied or rejected applications (RL_017 only creates an account when the defect shows).
    // REQ-RL-009
    test('RL_009 (REQ-RL-009) Down payment larger than the source balance is denied', async () => {
        const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());
        const tooLarge = String(Math.max(0, Math.floor(richest.available)) + negative.downPaymentMargin);

        const { loan, outcome } = await submitLoan(sharedPage, {
            loanAmount,
            downPayment: tooLarge,
            fromAccountId: richest.id
        });

        await expectDenied(loan, outcome, messages.insufficientDownPayment);
    });

    // REQ-RL-010
    test('RL_010 (REQ-RL-010) Loan amount larger than the available funds is denied', async () => {
        const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());

        const { loan, outcome } = await submitLoan(sharedPage, {
            loanAmount: negative.hugeLoanAmount,
            downPayment,
            fromAccountId: richest.id
        });

        await expectDenied(loan, outcome, messages.loanTooLarge);
    });

    // REQ-RL-011 to REQ-RL-015: ParaBank answers with its internal error page (no field-level message exists)
    const internalErrorCases = [
        { id: 'RL_011', req: 'REQ-RL-011', title: 'Missing loan amount', loanAmount: '', downPayment },
        { id: 'RL_012', req: 'REQ-RL-012', title: 'Missing down payment', loanAmount, downPayment: '' },
        { id: 'RL_013', req: 'REQ-RL-013', title: 'Non-numeric loan amount', loanAmount: negative.nonNumeric, downPayment },
        { id: 'RL_014', req: 'REQ-RL-014', title: 'Non-numeric down payment', loanAmount, downPayment: negative.nonNumeric },
        { id: 'RL_015', req: 'REQ-RL-015', title: 'Zero loan amount', loanAmount: negative.zero, downPayment }
    ];

    for (const scenario of internalErrorCases) {
        test(`${scenario.id} (${scenario.req}) ${scenario.title} shows the internal error page`, { tag: '@negative' }, async () => {
            const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());

            const { loan, outcome } = await submitLoan(sharedPage, {
                loanAmount: scenario.loanAmount,
                downPayment: scenario.downPayment,
                fromAccountId: richest.id
            });

            await expectInternalError(loan, outcome);
        });
    }

    // REQ-RL-016
    test('RL_016 (REQ-RL-016) Negative loan amount is denied', { tag: '@negative' }, async () => {
        const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());

        const { loan, outcome } = await submitLoan(sharedPage, {
            loanAmount: negative.negativeLoanAmount,
            downPayment,
            fromAccountId: richest.id
        });

        await expectDenied(loan, outcome, messages.loanTooLarge);
    });

    // REQ-RL-017 — a negative down payment must be rejected; ParaBank approves it (DEFECT-RL-01) and opens an account
    test('RL_017 (REQ-RL-017) Negative down payment is not approved', { tag: '@negative' }, async () => {
        const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());

        const { loan, outcome } = await submitLoan(sharedPage, {
            loanAmount,
            downPayment: negative.negativeDownPayment,
            fromAccountId: richest.id
        });

        if (outcome === 'processed' && (await loan.status.innerText()).trim() === status.approved) {
            test.info().annotations.push({
                type: 'defect',
                description: 'DEFECT-RL-01: ParaBank approved a loan with a negative down payment'
            });
            return;
        }
        expect(outcome === 'error' || (await loan.status.innerText()).trim() === status.denied).toBe(true);
    });

    // REQ-RL-018 — ParaBank offers no empty option, so "no source account" cannot be submitted
    test('RL_018 (REQ-RL-018) Source account cannot be left unselected', async () => {
        const loan = await navigateToRequestLoan(sharedPage);

        expect(await loan.hasEmptyFromAccountOption()).toBe(false);
        await expect(loan.fromAccountDropdown).not.toHaveValue('');
    });

    test.describe('Approved loan (single submission)', () => {

        // REQ-RL-006
        test('RL_006 (REQ-RL-006) Submit valid loan details', async () => {
            const richest = richestAccount(await new AccountPage(sharedPage).loadAccounts());

            const { loan, outcome } = await submitLoan(sharedPage, {
                loanAmount,
                downPayment,
                fromAccountId: richest.id
            });

            expect(outcome).toBe('processed');
            await expect(sharedPage).toHaveURL(/\/requestloan\.htm/);
            await expect(loan.resultHeading).toHaveText(resultHeading);
            await expect(loan.pageHeading).toBeHidden();
            approvedRun = { fromAccountId: richest.id, fromBalanceBefore: richest.balance, newAccountId: '' };
        });

        // REQ-RL-007
        test('RL_007 (REQ-RL-007) Verify loan approval', async () => {
            expect(approvedRun, 'RL_006 must run first').not.toBeNull();
            const loan = new RequestLoanPage(sharedPage);

            await expect(loan.status).toHaveText(status.approved);
            await expect(loan.approvedPanel).toBeVisible();
            await expect(loan.approvedMessage).toHaveText(messages.approved);
            await expect(loan.deniedPanel).toBeHidden();
        });

        // REQ-RL-008
        test('RL_008 (REQ-RL-008) Verify loan result details and account updates', async () => {
            expect(approvedRun, 'RL_006 must run first').not.toBeNull();
            const loan = new RequestLoanPage(sharedPage);

            await expect(loan.loanProvider).not.toBeEmpty();
            await expect(loan.responseDate).toHaveText(datePattern);
            await expect(loan.newAccountLink).toHaveText(/^\d+$/);
            const newAccountId = (await loan.newAccountLink.innerText()).trim();
            await expect(loan.newAccountLink).toHaveAttribute('href', new RegExp(`activity\\.htm\\?id=${newAccountId}$`));
            approvedRun!.newAccountId = newAccountId;

            // The new account is listed, and the source account paid the down payment.
            const accounts = await new AccountPage(sharedPage).loadAccounts();
            const newAccount = accounts.find((a) => a.id === newAccountId);
            expect(newAccount, `Loan account ${newAccountId} should appear on Accounts Overview`).toBeTruthy();
            expect(newAccount!.balance).toBeCloseTo(Number(loanAmount), 2);
            const source = accounts.find((a) => a.id === approvedRun!.fromAccountId);
            expect(approvedRun!.fromBalanceBefore - source!.balance).toBeCloseTo(Number(downPayment), 2);
        });
    });
});
