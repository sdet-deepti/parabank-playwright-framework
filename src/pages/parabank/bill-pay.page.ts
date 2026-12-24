import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { AccountSelect } from '../components/account-select.component';
import { BillPayPayeeFields } from '../../../test-data/bill-pay.data';

export class BillPayPage extends BasePage {

    readonly payeeName: Locator;
    readonly address: Locator;
    readonly city: Locator;
    readonly state: Locator;
    readonly zipCode: Locator;
    readonly phone: Locator;
    readonly accountNumber: Locator;
    readonly verifyAccount: Locator;
    readonly amount: Locator;
    readonly fromAccount: AccountSelect;
    readonly fromAccountDropdown: Locator;
    readonly sendPaymentButton: Locator;
    readonly pageHeading: Locator;
    readonly billPayForm: Locator;
    readonly rightPanel: Locator;
    readonly successHeading: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        super(page);

        this.payeeName = this.page.locator('[name="payee.name"]');
        this.address = this.page.locator('[name="payee.address.street"]');
        this.city = this.page.locator('[name="payee.address.city"]');
        this.state = this.page.locator('[name="payee.address.state"]');
        this.zipCode = this.page.locator('[name="payee.address.zipCode"]');
        this.phone = this.page.locator('[name="payee.phoneNumber"]');
        this.accountNumber = this.page.locator('[name="payee.accountNumber"]');
        this.verifyAccount = this.page.locator('[name="verifyAccount"]');
        this.amount = this.page.locator('[name="amount"]');
        this.fromAccountDropdown = this.page.locator('[name="fromAccountId"]');
        this.fromAccount = new AccountSelect(this.fromAccountDropdown);
        this.sendPaymentButton = this.page.getByRole('button', { name: 'Send Payment' });
        this.pageHeading = this.page.getByRole('heading', { name: 'Bill Payment Service' });
        this.billPayForm = this.page.locator('#billPayForm');
        this.rightPanel = this.page.locator('#rightPanel');
        this.successHeading = this.page.getByRole('heading', { name: 'Bill Payment Complete' });
        this.successMessage = this.page.getByText(/Bill Payment to/i);
    }

    async waitForFromAccount(): Promise<void> {
        await this.fromAccount.waitUntilLoaded();
    }

    async fillFromPayeeFields(fields: BillPayPayeeFields): Promise<void> {
        await this.payeeName.fill(fields.payeeName);
        await this.address.fill(fields.address);
        await this.city.fill(fields.city);
        await this.state.fill(fields.state);
        await this.zipCode.fill(fields.zipCode);
        await this.phone.fill(fields.phone);
        await this.accountNumber.fill(fields.accountNumber);
        await this.verifyAccount.fill(fields.verifyAccount);
        await this.amount.fill(fields.amount);
    }

    async selectFromAccountByNumber(accountNumber: string): Promise<void> {
        await this.fromAccount.selectByNumber(accountNumber);
    }

    async clickSendPayment(): Promise<void> {
        await this.sendPaymentButton.click();
    }

    // ParaBank keeps hidden validation spans in the DOM, so only visible errors count.
    visibleErrors(): Locator {
        return this.rightPanel.locator('.error:visible');
    }

    // Waits for ParaBank to answer a submit: the confirmation, or a visible validation error. Returns which one.
    async waitForOutcome(): Promise<'success' | 'error'> {
        await expect(this.successHeading.or(this.visibleErrors().first())).toBeVisible();
        return (await this.successHeading.isVisible()) ? 'success' : 'error';
    }

    async rightPanelText(): Promise<string> {
        return (await this.rightPanel.innerText()).trim();
    }

    async successPanelText(): Promise<string> {
        await this.successHeading.waitFor();
        const heading = (await this.successHeading.innerText()).trim();
        const line = (await this.successMessage.innerText()).trim();
        return `${heading}\n\n${line}`.trim();
    }
}