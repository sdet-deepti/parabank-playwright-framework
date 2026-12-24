import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/base.page';
import type { ParabankRegistrationForm } from '../../../test-data/parabank-registration.data';

export class RegisterPage extends BasePage {

    // One locator per form field, keyed like ParabankRegistrationForm (insertion order = on-screen order).
    readonly fields: Record<keyof ParabankRegistrationForm, Locator>;
    readonly registerButton: Locator;
    readonly successMessage: Locator;
    readonly usernameExistsError: Locator;
    readonly errorMessages: Locator;

    constructor(page: Page) {
        super(page);

        // The captions are table cells, not <label> elements. The ids are the stable locators.
        this.fields = {
            firstName: this.page.locator('[id="customer.firstName"]'),
            lastName: this.page.locator('[id="customer.lastName"]'),
            address: this.page.locator('[id="customer.address.street"]'),
            city: this.page.locator('[id="customer.address.city"]'),
            state: this.page.locator('[id="customer.address.state"]'),
            zipCode: this.page.locator('[id="customer.address.zipCode"]'),
            phone: this.page.locator('[id="customer.phoneNumber"]'),
            ssn: this.page.locator('[id="customer.ssn"]'),
            username: this.page.locator('[id="customer.username"]'),
            password: this.page.locator('[id="customer.password"]'),
            confirmPassword: this.page.locator('[id="repeatedPassword"]')
        };

        this.registerButton = this.page.getByRole('button', { name: 'Register' });
        this.successMessage = this.page.getByText('Your account was created successfully. You are now logged in.');
        this.usernameExistsError = this.page.getByText('This username already exists.');
        this.errorMessages = this.page.locator('.error');
    }

    async navigateToRegisterPage(): Promise<void> {
        await this.navigateTo('register.htm');
    }

    // Fills every field and submits. Pass a blank or mismatched value in `user` for negative cases.
    async register(user: ParabankRegistrationForm): Promise<void> {
        for (const [field, locator] of Object.entries(this.fields)) {
            await locator.fill(user[field as keyof ParabankRegistrationForm]);
        }
        await this.registerButton.click();
    }

    async verifyRegisterPageDisplayed(): Promise<void> {
        await expect(this.page.getByRole('heading', { name: 'Signing up is easy!' })).toBeVisible();
        for (const locator of Object.values(this.fields)) {
            await expect(locator).toBeVisible();
        }
        await expect(this.registerButton).toBeVisible();
    }
}
