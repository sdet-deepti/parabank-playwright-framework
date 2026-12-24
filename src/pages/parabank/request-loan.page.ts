import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import { AccountSelect } from '../components/account-select.component';

export type LoanApplication = { loanAmount: string; downPayment: string; fromAccountId: string };

export class RequestLoanPage extends BasePage {

    readonly pageHeading: Locator;
    readonly loanAmount: Locator;
    readonly downPayment: Locator;
    readonly fromAccountDropdown: Locator;
    readonly fromAccount: AccountSelect;
    readonly applyNowButton: Locator;

    // Result panel (visible after a processed application) and the page-level error panel
    readonly result: Locator;
    readonly resultHeading: Locator;
    readonly loanProvider: Locator;
    readonly responseDate: Locator;
    readonly status: Locator;
    readonly approvedPanel: Locator;
    readonly approvedMessage: Locator;
    readonly newAccountLink: Locator;
    readonly deniedPanel: Locator;
    readonly deniedMessage: Locator;
    readonly errorPanel: Locator;
    readonly errorHeading: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);

        this.pageHeading = this.page.getByRole('heading', { name: 'Apply for a Loan' });
        this.loanAmount = this.page.locator('#amount');
        this.downPayment = this.page.locator('#downPayment');
        this.fromAccountDropdown = this.page.locator('#fromAccountId');
        this.fromAccount = new AccountSelect(this.fromAccountDropdown);
        this.applyNowButton = this.page.getByRole('button', { name: 'Apply Now' });

        this.result = this.page.locator('#requestLoanResult');
        this.resultHeading = this.result.getByRole('heading', { name: 'Loan Request Processed' });
        this.loanProvider = this.page.locator('#loanProviderName');
        this.responseDate = this.page.locator('#responseDate');
        this.status = this.page.locator('#loanStatus');
        this.approvedPanel = this.page.locator('#loanRequestApproved');
        this.approvedMessage = this.approvedPanel.locator('p').first();
        this.newAccountLink = this.page.locator('#newAccountId');
        this.deniedPanel = this.page.locator('#loanRequestDenied');
        this.deniedMessage = this.deniedPanel.locator('.error');
        this.errorPanel = this.page.locator('#requestLoanError');
        this.errorHeading = this.errorPanel.getByRole('heading', { name: 'Error!' });
        this.errorMessage = this.errorPanel.locator('.error');
    }

    async waitForFromAccounts(): Promise<void> {
        await this.fromAccount.waitUntilLoaded();
    }

    async fromAccountOptionLabels(): Promise<string[]> {
        return (await this.fromAccountDropdown.locator('option').allTextContents()).map((label) => label.trim());
    }

    async hasEmptyFromAccountOption(): Promise<boolean> {
        const values = await this.fromAccountDropdown.locator('option').evaluateAll((options) =>
            options.map((option) => (option as HTMLOptionElement).value.trim())
        );
        return values.includes('');
    }

    async enterLoanAmount(amount: string): Promise<void> {
        await this.loanAmount.fill(amount);
    }

    async enterDownPayment(amount: string): Promise<void> {
        await this.downPayment.fill(amount);
    }

    async clickApplyNow(): Promise<void> {
        await this.applyNowButton.click();
    }

    // Fills the whole form and submits it. Pass '' for a field to leave it blank.
    async applyForLoan({ loanAmount, downPayment, fromAccountId }: LoanApplication): Promise<void> {
        await this.waitForFromAccounts();
        await this.enterLoanAmount(loanAmount);
        await this.enterDownPayment(downPayment);
        await this.fromAccount.selectByNumber(fromAccountId);
        await this.clickApplyNow();
    }

    // Waits for ParaBank to answer: the processed panel (approved or denied) or the internal error page.
    // The loan provider can take up to 30s to time out on the public site, so the wait is longer than the default.
    async waitForOutcome(): Promise<'processed' | 'error'> {
        await expect(this.page.locator('#requestLoanResult:visible, #requestLoanError:visible')).toBeVisible({
            timeout: 40_000
        });
        return (await this.result.isVisible()) ? 'processed' : 'error';
    }
}
