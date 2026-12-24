import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { AccountSelect } from '../components/account-select.component';

export class FindTransactionsPage extends BasePage {

    readonly pageHeading: Locator;
    readonly rightPanel: Locator;
    readonly accountDropdown: Locator;
    readonly account: AccountSelect;
    readonly transactionId: Locator;
    readonly findByIdButton: Locator;
    readonly transactionDate: Locator;
    readonly findByDateButton: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;
    readonly findByDateRangeButton: Locator;
    readonly amount: Locator;
    readonly findByAmountButton: Locator;
    readonly resultsHeading: Locator;
    readonly transactionTable: Locator;
    readonly transactionDetailHeading: Locator;

    constructor(page: Page) {
        super(page);

        this.rightPanel = this.page.locator('#rightPanel');
        this.pageHeading = this.rightPanel.getByRole('heading', { name: 'Find Transactions', exact: true });
        this.accountDropdown = this.page.locator('#accountId');
        this.account = new AccountSelect(this.accountDropdown);
        this.transactionId = this.page.locator('#transactionId');
        this.findByIdButton = this.page.locator('#findById');
        this.transactionDate = this.page.locator('#transactionDate');
        this.findByDateButton = this.page.locator('#findByDate');
        this.fromDate = this.page.locator('#fromDate');
        this.toDate = this.page.locator('#toDate');
        this.findByDateRangeButton = this.page.locator('#findByDateRange');
        this.amount = this.page.locator('#amount');
        this.findByAmountButton = this.page.locator('#findByAmount');
        this.resultsHeading = this.page.getByRole('heading', { name: 'Transaction Results' });
        this.transactionTable = this.page.locator('#transactionTable');
        this.transactionDetailHeading = this.page.getByRole('heading', { name: 'Transaction Details' });
    }

    async waitForAccountDropdown(): Promise<void> {
        await this.account.waitUntilLoaded();
    }

    async selectAccountByNumber(accountNumber: string): Promise<void> {
        await this.account.selectByNumber(accountNumber);
    }

    async accountOptionLabels(): Promise<string[]> {
        return (await this.accountDropdown.locator('option').allTextContents()).map((label) => label.trim()).filter(Boolean);
    }

    async hasEmptyAccountOption(): Promise<boolean> {
        const values = await this.accountDropdown.locator('option').evaluateAll((options) =>
            options.map((o) => (o as HTMLOptionElement).value.trim())
        );
        return values.some((value) => value === '');
    }

    async fillTransactionId(value: string): Promise<void> {
        await this.transactionId.fill(value);
    }

    async clickFindById(): Promise<void> {
        await this.findByIdButton.click();
    }

    async searchByTransactionId(accountNumber: string, transactionId: string): Promise<void> {
        await this.selectAccountByNumber(accountNumber);
        await this.fillTransactionId(transactionId);
        await this.clickFindById();
    }

    async fillTransactionDate(value: string): Promise<void> {
        await this.transactionDate.fill(value);
    }

    async clickFindByDate(): Promise<void> {
        await this.findByDateButton.click();
    }

    async searchByDate(accountNumber: string, dateMmDdYyyy: string): Promise<void> {
        await this.selectAccountByNumber(accountNumber);
        await this.fillTransactionDate(dateMmDdYyyy);
        await this.clickFindByDate();
    }

    async fillDateRange(from: string, to: string): Promise<void> {
        await this.fromDate.fill(from);
        await this.toDate.fill(to);
    }

    async clickFindByDateRange(): Promise<void> {
        await this.findByDateRangeButton.click();
    }

    async searchByDateRange(accountNumber: string, from: string, to: string): Promise<void> {
        await this.selectAccountByNumber(accountNumber);
        await this.fillDateRange(from, to);
        await this.clickFindByDateRange();
    }

    async fillAmount(value: string): Promise<void> {
        await this.amount.fill(value);
    }

    async clickFindByAmount(): Promise<void> {
        await this.findByAmountButton.click();
    }

    async searchByAmount(accountNumber: string, amount: string): Promise<void> {
        await this.selectAccountByNumber(accountNumber);
        await this.fillAmount(amount);
        await this.clickFindByAmount();
    }

    resultBodyRows(): Locator {
        return this.transactionTable.locator('tbody tr');
    }

    async resultRowCount(): Promise<number> {
        return this.resultBodyRows().count();
    }

    // ParaBank keeps hidden validation spans in the DOM, so only visible errors count.
    visibleErrors(): Locator {
        return this.rightPanel.locator('.error:visible');
    }

    // Waits for ParaBank to answer a search: the results panel (possibly with zero rows) or a visible validation error.
    async waitForOutcome(): Promise<'results' | 'error'> {
        await expect(this.resultsHeading.or(this.visibleErrors().first())).toBeVisible();
        return (await this.resultsHeading.isVisible()) ? 'results' : 'error';
    }

    firstResultTransactionLink(): Locator {
        return this.resultBodyRows().first().locator('a').first();
    }

    async clickFirstResultTransactionLink(): Promise<void> {
        await this.firstResultTransactionLink().click();
    }
}
