import { test, expect } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { AccountPage } from '../../src/pages/parabank/account.page';
import { OpenNewAccountPage } from '../../src/pages/parabank/open-new-account.page';
import { TransferFundsPage } from '../../src/pages/parabank/transfer-funds.page';
import { BillPayPage } from '../../src/pages/parabank/bill-pay.page';
import { RequestLoanPage } from '../../src/pages/parabank/request-loan.page';
import { HomePage } from '../../src/pages/parabank/home.page';
import { parabankE2eData } from '../../test-data/parabank-e2e.data';
import { transferFundsData } from '../../test-data/transfer-funds.data';
import { requestLoanData } from '../../test-data/request-loan.data';

test('ParaBank Account Services — one login, one session', async ({ page }) => {

    const menu = new AccountServicesMenuPage(page);
    const openAccountPage = new OpenNewAccountPage(page);
    const transferPage = new TransferFundsPage(page);
    const billPayPage = new BillPayPage(page);
    const loanPage = new RequestLoanPage(page);
    const homePage = new HomePage(page);

    const { openNewAccount, transferFunds, billPay, requestLoan } = parabankE2eData;

    // 1. Login once (the helper registers the saved user only if the shared database lost it)
    await ensureParabankSession(page);

    // 2. Open New Account, funded from the richest account so the new account starts with its deposit
    const [richest] = [...(await new AccountPage(page).loadAccounts())].sort((a, b) => b.available - a.available);
    expect(richest.available, 'No funded account to open a new account from').toBeGreaterThan(0);
    await menu.openOpenNewAccount();
    await openAccountPage.waitForFundSourceAccounts();
    await openAccountPage.selectAccountType(openNewAccount.accountType);
    await openAccountPage.selectFundSourceByNumber(richest.id);
    await openAccountPage.clickOpenNewAccount();
    await expect(openAccountPage.successMessage).toBeVisible();
    const newAccountNumber = await openAccountPage.getOpenedAccountNumber();

    // 3. Transfer Funds
    await menu.openTransferFunds();
    await transferPage.waitForAccounts();
    await transferPage.selectFromAccountByIndex(0);
    await transferPage.selectToAccountByIndex(1);
    await transferPage.enterAmount(transferFunds.amount);
    await transferPage.clickTransfer();
    await expect(transferPage.successHeading).toBeVisible();
    await expect(transferPage.successMessage).toHaveText(transferFundsData.transferMessagePattern);

    // 4. Bill Pay
    await menu.openBillPay();
    await billPayPage.waitForFromAccount();
    await billPayPage.fillFromPayeeFields(billPay);
    await billPayPage.clickSendPayment();
    await expect(billPayPage.successHeading).toBeVisible();
    await expect(billPayPage.successMessage).toBeVisible();

    // 5. Request Loan
    await menu.openRequestLoan();
    await loanPage.applyForLoan({
        loanAmount: requestLoan.loanAmount,
        downPayment: requestLoan.downPaymentExceedsBalance,
        fromAccountId: newAccountNumber
    });
    expect(await loanPage.waitForOutcome()).toBe('processed');
    await expect(loanPage.status).toHaveText(requestLoanData.status.denied);
    await expect(loanPage.deniedMessage).toHaveText(requestLoan.insufficientFundsMessage);

    // 6. Logout
    await menu.clickLogOut();
    await homePage.verifyLoginPageDisplayed();
    await expect(page).toHaveURL(/\/index\.htm/);

});