import { Page } from '@playwright/test';

export class BasePage {

    protected readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    // Open a path relative to baseURL (https://parabank.parasoft.com/parabank/)
    async navigateTo(path: string): Promise<void> {
        await this.page.goto(path);
    }
}
