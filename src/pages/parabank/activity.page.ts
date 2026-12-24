import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base/base.page';

export class ActivityPage extends BasePage {

    readonly accountDetailsRegion: Locator;
    readonly accountDetailsHeading: Locator;
    readonly accountId: Locator;
    readonly accountType: Locator;
    readonly balance: Locator;
    readonly availableBalance: Locator;
    readonly accountActivityHeading: Locator;
    readonly noTransactionsMessage: Locator;
    readonly transactionRows: Locator;

    constructor(page: Page) {
        super(page);

        this.accountDetailsRegion = this.page.locator('#accountDetails');
        this.accountDetailsHeading = this.accountDetailsRegion.getByRole('heading', { name: 'Account Details' });
        this.accountId = this.page.locator('#accountId');
        this.accountType = this.page.locator('#accountType');
        this.balance = this.page.locator('#balance');
        this.availableBalance = this.page.locator('#availableBalance');
        this.accountActivityHeading = this.page.getByRole('heading', { name: 'Account Activity' });
        this.noTransactionsMessage = this.page.getByText('No transactions found.');
        this.transactionRows = this.page.locator('#transactionTable tbody tr');
    }
}