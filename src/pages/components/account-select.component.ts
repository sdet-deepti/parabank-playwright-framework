import { Locator, expect } from '@playwright/test';

// ParaBank account dropdown (#fromAccountId etc.). Option text is the account number (e.g. 16563).
export class AccountSelect {

    constructor(private readonly dropdown: Locator) {}

    private optionFor(accountNumber: string): Locator {
        return this.dropdown.locator('option', { hasText: new RegExp(`^\\s*${accountNumber}\\s*$`) });
    }

    async waitUntilLoaded(): Promise<void> {
        await expect(this.dropdown.locator('option')).not.toHaveCount(0);
    }

    async selectByNumber(accountNumber: string): Promise<void> {
        const option = this.optionFor(accountNumber);
        await expect(option, `Account ${accountNumber} was not found in the dropdown`).toHaveCount(1);
        await this.dropdown.selectOption((await option.getAttribute('value'))!);
    }

    async selectByIndex(index: number): Promise<void> {
        await this.dropdown.selectOption({ index });
    }

    async selectFirst(): Promise<void> {
        await this.selectByIndex(0);
    }
}
