import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { AccountSelect } from '../components/account-select.component';

export type OpenAccountTypeLabel = 'CHECKING' | 'SAVINGS';

export class OpenNewAccountPage extends BasePage {

    readonly pageHeading: Locator;
    readonly accountType: Locator;
    readonly fromAccountId: Locator;
    readonly fromAccount: AccountSelect;
    readonly openNewAccountButton: Locator;
    readonly openAccountResult: Locator;
    readonly successHeading: Locator;
    readonly successMessage: Locator;
    readonly newAccountIdLink: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);

        this.pageHeading = this.page.getByRole('heading', { name: 'Open New Account' });
        this.accountType = this.page.locator('#type');
        this.fromAccountId = this.page.locator('#fromAccountId');
        this.fromAccount = new AccountSelect(this.fromAccountId);
        this.openNewAccountButton = this.page.getByRole('button', { name: 'Open New Account' });
        this.openAccountResult = this.page.locator('#openAccountResult');
        this.successHeading = this.openAccountResult.getByRole('heading', { name: 'Account Opened!' });
        this.successMessage = this.openAccountResult.getByText('Congratulations, your account is now open.');
        this.newAccountIdLink = this.page.locator('#newAccountId');
        this.errorMessage = this.page.locator('#rightPanel .error');
    }

    async waitForFundSourceAccounts(): Promise<void> {
        await this.fromAccount.waitUntilLoaded();
    }

    async selectAccountType(typeLabel: OpenAccountTypeLabel): Promise<void> {
        await this.accountType.selectOption({ label: typeLabel });
    }

    async selectFirstFundSourceAccount(): Promise<void> {
        await this.fromAccount.selectFirst();
    }

    async selectFundSourceByNumber(accountNumber: string): Promise<void> {
        await this.fromAccount.selectByNumber(accountNumber);
    }

    async clickOpenNewAccount(): Promise<void> {
        await this.openNewAccountButton.click();
    }

    async getOpenedAccountNumber(): Promise<string> {
        await expect(this.openAccountResult).toContainText(/Your new account number:/i);
        await expect(this.newAccountIdLink).toBeVisible();
        const accountNumber = (await this.newAccountIdLink.textContent())?.trim() ?? '';
        expect(accountNumber, 'New account number not found on #newAccountId').toMatch(/^\d+$/);
        return accountNumber;
    }
}