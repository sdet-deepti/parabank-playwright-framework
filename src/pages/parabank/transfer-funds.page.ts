import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { AccountSelect } from '../components/account-select.component';

export class TransferFundsPage extends BasePage {

    readonly amount: Locator;
    readonly fromAccount: AccountSelect;
    readonly toAccount: AccountSelect;
    readonly transferButton: Locator;
    readonly pageHeading: Locator;
    readonly successHeading: Locator;
    readonly successMessage: Locator;
    readonly rightPanel: Locator;

    constructor(page: Page) {
        super(page);

        this.amount = this.page.locator('#amount');
        this.fromAccount = new AccountSelect(this.page.locator('#fromAccountId'));
        this.toAccount = new AccountSelect(this.page.locator('#toAccountId'));
        this.transferButton = this.page.getByRole('button', { name: 'Transfer' });
        this.pageHeading = this.page.getByRole('heading', { name: 'Transfer Funds' });
        this.successHeading = this.page.getByRole('heading', { name: 'Transfer Complete!' });
        this.successMessage = this.page.getByText(/has been transferred from account/i);
        this.rightPanel = this.page.locator('#rightPanel');
    }

    async waitForAccounts(): Promise<void> {
        await this.fromAccount.waitUntilLoaded();
        await this.toAccount.waitUntilLoaded();
    }

    async enterAmount(amount: string): Promise<void> {
        await this.amount.fill(amount);
    }

    async clearAmount(): Promise<void> {
        await this.amount.fill('');
    }

    async selectFromAccountByIndex(index: number): Promise<void> {
        await this.fromAccount.selectByIndex(index);
    }

    async selectToAccountByIndex(index: number): Promise<void> {
        await this.toAccount.selectByIndex(index);
    }

    async selectDistinctAccountsByIndex(fromIndex: number, toIndex: number): Promise<void> {
        await this.selectFromAccountByIndex(fromIndex);
        await this.selectToAccountByIndex(toIndex);
    }

    async selectSameAccountNumber(accountNumber: string): Promise<void> {
        await this.fromAccount.selectByNumber(accountNumber);
        await this.toAccount.selectByNumber(accountNumber);
    }

    async clickTransfer(): Promise<void> {
        await this.transferButton.click();
    }

    async fromOptionLabels(): Promise<string[]> {
        return (await this.page.locator('#fromAccountId option').allTextContents()).map((label) => label.trim()).filter(Boolean);
    }

    async toOptionLabels(): Promise<string[]> {
        return (await this.page.locator('#toAccountId option').allTextContents()).map((label) => label.trim()).filter(Boolean);
    }

    async optionCount(): Promise<number> {
        return this.page.locator('#fromAccountId option').count();
    }

    // ParaBank keeps hidden validation spans in the DOM, so only visible errors count.
    visibleErrors(): Locator {
        return this.rightPanel.locator('.error:visible');
    }

    // Waits for ParaBank to answer a submit: the confirmation, or a visible error. Returns which one.
    async waitForOutcome(): Promise<'success' | 'error'> {
        await expect(this.successHeading.or(this.visibleErrors().first())).toBeVisible();
        return (await this.successHeading.isVisible()) ? 'success' : 'error';
    }

    async resultRegionText(): Promise<string> {
        return (await this.amountResult.innerText()).trim();
    }

    // Heading plus transfer line (ParaBank splits the confirmation across sibling nodes).
    async successPanelText(): Promise<string> {
        await this.successHeading.waitFor();
        const heading = (await this.successHeading.innerText()).trim();
        const line = (await this.successMessage.innerText()).trim();
        return `${heading} ${line}`.trim();
    }
}