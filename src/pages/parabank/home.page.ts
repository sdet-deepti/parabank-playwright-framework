import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';

export class HomePage extends BasePage {

    readonly username: Locator;
    readonly password: Locator;
    readonly loginButton: Locator;
    readonly registerLink: Locator;
    readonly forgotLoginLink: Locator;
    readonly customerLoginHeading: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);

        this.customerLoginHeading = this.page.getByRole('heading', { name: 'Customer Login' });

        this.username = this.page.locator('#loginPanel input[name="username"]');
        this.password = this.page.locator('#loginPanel input[name="password"]');

        this.loginButton = this.page.getByRole('button', {
            name: 'Log In'
        });

        this.registerLink = this.page.locator('#loginPanel').getByRole('link', { name: 'Register' });
        this.forgotLoginLink = this.page.locator('#loginPanel').getByRole('link', { name: 'Forgot login info?' });

        this.errorMessage = this.page.locator('#rightPanel .error');
    }

    async openApplication(): Promise<void> {
        await this.navigateTo('index.htm');
    }

    async clickRegisterLink(): Promise<void> {
        await this.registerLink.click();
    }

    async clickForgotLoginLink(): Promise<void> {
        await this.forgotLoginLink.click();
    }

    async enterUsername(username: string): Promise<void> {
        await this.username.fill(username);
    }

    async enterPassword(password: string): Promise<void> {
        await this.password.fill(password);
    }

    async clickLogin(): Promise<void> {
        await this.loginButton.click();
    }

    async submitLoginWithEnter(): Promise<void> {
        await this.password.press('Enter');
    }

    async login(username: string, password: string): Promise<void> {
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
    }

    // Submits the form and waits for ParaBank to answer. True when logged in; false when the login page re-renders.
    async loginAndWaitForOutcome(username: string, password: string): Promise<boolean> {
        await this.login(username, password);
        await this.page.waitForURL(/\/(overview|login)\.htm/);
        return /\/overview\.htm/.test(this.page.url());
    }

    async openLoginPage(): Promise<void> {
        await this.openApplication();
        await this.verifyLoginPageDisplayed();
    }

    async verifyLoginPageDisplayed(): Promise<void> {
        await expect(this.customerLoginHeading).toBeVisible();
        await expect(this.username).toBeVisible();
        await expect(this.password).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }
}