import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page';

// Left panel shown after a customer is signed in.
export class AccountServicesMenuPage extends BasePage {

    readonly logOutLink: Locator;

    constructor(page: Page) {
        super(page);

        this.logOutLink = this.page.getByRole('link', { name: 'Log Out' });
    }

    async openOpenNewAccount(): Promise<void> {
        await this.page.getByRole('link', { name: 'Open New Account' }).click();
    }

    async openTransferFunds(): Promise<void> {
        await this.page.getByRole('link', { name: 'Transfer Funds' }).click();
    }

    async openBillPay(): Promise<void> {
        await this.page.getByRole('link', { name: 'Bill Pay' }).click();
    }

    async openFindTransactions(): Promise<void> {
        await this.page.getByRole('link', { name: 'Find Transactions' }).click();
    }

    async openRequestLoan(): Promise<void> {
        await this.page.getByRole('link', { name: 'Request Loan' }).click();
    }

    async clickLogOut(): Promise<void> {
        await this.logOutLink.click();
    }
}
