import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { parseUsdAmount } from '../../utils/money';

export type OverviewAccount = { id: string; balance: number; available: number };

export class AccountPage extends BasePage {

    readonly accountsOverviewHeading: Locator;
    readonly accountTable: Locator;
    readonly logOutLink: Locator;

    constructor(page: Page) {
        super(page);
        this.accountsOverviewHeading = this.page.getByRole('heading', { name: 'Accounts Overview' });
        this.accountTable = this.page.locator('#accountTable');
        this.logOutLink = this.page.getByRole('link', { name: 'Log Out' });
    }

    accountDataRows(): Locator {
        return this.accountTable.locator('tbody tr').filter({ has: this.page.locator('a') });
    }

    totalBalanceRow(): Locator {
        return this.accountTable.locator('tbody tr').filter({ hasText: 'Total' });
    }

    tableFootnote(): Locator {
        return this.accountTable.locator('tfoot');
    }

    accountRowLinkAt(index: number): Locator {
        return this.accountDataRows().nth(index).locator('a').first();
    }

    async openAccountsOverview(): Promise<void> {
        await this.page.getByRole('link', { name: 'Accounts Overview' }).click();
    }

    accountOverviewLink(accountNumber: string): Locator {
        return this.accountTable.locator('a', { hasText: accountNumber });
    }

    async waitForAccountLinks(): Promise<void> {
        await expect(this.accountTable.locator('tbody a').first()).toBeVisible({ timeout: 15_000 });
    }

    async clickAccountNumber(accountNumber: string): Promise<void> {
        await this.accountOverviewLink(accountNumber).click();
    }

    async verifyAccountsOverviewDisplayed(): Promise<void> {
        await expect(this.page).toHaveURL(/\/overview\.htm/);
        await expect(this.accountsOverviewHeading).toBeVisible();
    }

    // Opens Accounts Overview and reads every customer account row (balance and available amount as numbers).
    async loadAccounts(): Promise<OverviewAccount[]> {
        await this.openAccountsOverview();
        await this.verifyAccountsOverviewDisplayed();
        await this.waitForAccountLinks();

        const rows = this.accountDataRows();
        const accounts: OverviewAccount[] = [];
        for (let i = 0; i < (await rows.count()); i++) {
            const cells = rows.nth(i).locator('td');
            accounts.push({
                id: (await rows.nth(i).locator('a').first().innerText()).trim(),
                balance: parseUsdAmount(await cells.nth(1).innerText()),
                available: parseUsdAmount(await cells.nth(2).innerText())
            });
        }
        expect(accounts.length, 'Accounts Overview lists no customer accounts').toBeGreaterThan(0);
        return accounts;
    }
}