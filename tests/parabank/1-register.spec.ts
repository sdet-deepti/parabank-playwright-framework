import { test, expect } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { HomePage } from '../../src/pages/parabank/home.page';
import { RegisterPage } from '../../src/pages/parabank/register.page';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { parabankRegistrationData, ParabankRegistrationForm } from '../../test-data/parabank-registration.data';
import { buildNewUser, parabankRegisterMessages } from '../../test-data/parabank-register-new-user.data';

// Spec: specs/registration/registration-requirements.md (REG_001 to REG_017 map to REQ-REG-001 to REQ-REG-017).

test.describe('ParaBank Registration', () => {

    test.describe('Register page', () => {

        let registerPage: RegisterPage;
        let menu: AccountServicesMenuPage;

        test.beforeEach(async ({ page }) => {
            registerPage = new RegisterPage(page);
            menu = new AccountServicesMenuPage(page);
            await registerPage.navigateToRegisterPage();
            await registerPage.verifyRegisterPageDisplayed();
        });

        // One submission covers four requirements, so a run creates one user, not four.
        test('REG_001 REG_002 REG_003 REG_004 Register a new user with a unique username', async ({ page }) => {
            const user = buildNewUser();

            await test.step('REG_001 (REQ-REG-001) Submit all valid details', async () => {
                await registerPage.register(user);
                await expect(registerPage.registerButton).toBeHidden();
            });

            await test.step('REG_002 (REQ-REG-002) Unique username is accepted', async () => {
                await expect(registerPage.usernameExistsError).toBeHidden();
                await expect(registerPage.errorMessages).toHaveCount(0);
            });

            await test.step('REG_003 (REQ-REG-003) Confirmation message is shown', async () => {
                await expect(registerPage.successMessage).toBeVisible();
                await expect(registerPage.successMessage).toHaveText(parabankRegisterMessages.success);
            });

            await test.step('REG_004 (REQ-REG-004) User is logged in after registration', async () => {
                await expect(menu.logOutLink).toBeVisible();
                await expect(page).not.toHaveURL(/\/index\.htm/);
            });
        });

        // REG_006 to REG_016: every other field is valid; one field is blank or mismatched.
        const rejectedCases: {
            id: string;
            req: string;
            title: string;
            override: Partial<ParabankRegistrationForm>;
            message: string;
        }[] = [
            { id: 'REG_006', req: 'REQ-REG-006', title: 'Empty first name is rejected', override: { firstName: '' }, message: parabankRegisterMessages.firstNameRequired },
            { id: 'REG_007', req: 'REQ-REG-007', title: 'Empty last name is rejected', override: { lastName: '' }, message: parabankRegisterMessages.lastNameRequired },
            { id: 'REG_008', req: 'REQ-REG-008', title: 'Empty username is rejected', override: { username: '' }, message: parabankRegisterMessages.usernameRequired },
            { id: 'REG_009', req: 'REQ-REG-009', title: 'Empty password is rejected', override: { password: '' }, message: parabankRegisterMessages.passwordRequired },
            { id: 'REG_010', req: 'REQ-REG-010', title: 'Empty confirm password is rejected', override: { confirmPassword: '' }, message: parabankRegisterMessages.confirmRequired },
            { id: 'REG_011', req: 'REQ-REG-011', title: 'Mismatched password and confirmation is rejected', override: { confirmPassword: 'other-pass' }, message: parabankRegisterMessages.passwordsMismatch },
            { id: 'REG_012', req: 'REQ-REG-012', title: 'Empty address is rejected', override: { address: '' }, message: parabankRegisterMessages.addressRequired },
            { id: 'REG_013', req: 'REQ-REG-013', title: 'Empty city is rejected', override: { city: '' }, message: parabankRegisterMessages.cityRequired },
            { id: 'REG_014', req: 'REQ-REG-014', title: 'Empty state is rejected', override: { state: '' }, message: parabankRegisterMessages.stateRequired },
            { id: 'REG_015', req: 'REQ-REG-015', title: 'Empty zip code is rejected', override: { zipCode: '' }, message: parabankRegisterMessages.zipCodeRequired },
            { id: 'REG_016', req: 'REQ-REG-016', title: 'Empty SSN is rejected', override: { ssn: '' }, message: parabankRegisterMessages.ssnRequired }
        ];

        for (const scenario of rejectedCases) {
            test(`${scenario.id} (${scenario.req}) ${scenario.title}`, async ({ page }) => {
                await registerPage.register({ ...buildNewUser(), ...scenario.override });

                await expect(registerPage.errorMessages).toHaveText([scenario.message]);
                await expect(registerPage.successMessage).toBeHidden();
                await expect(menu.logOutLink).toHaveCount(0);
                await expect(page).toHaveURL(/\/register\.htm/);
                await registerPage.verifyRegisterPageDisplayed();
            });
        }

        // REG_017 (REQ-REG-017): Phone is the only optional field; this creates one more user per run.
        test('REG_017 (REQ-REG-017) Registration succeeds without a phone number', async ({ page }) => {
            await registerPage.register({ ...buildNewUser(), phone: '' });

            await expect(registerPage.successMessage).toHaveText(parabankRegisterMessages.success);
            await expect(registerPage.errorMessages).toHaveCount(0);
            await expect(menu.logOutLink).toBeVisible();
            await expect(page).not.toHaveURL(/\/index\.htm/);
        });

    });

    // REG_005 (REQ-REG-005): the saved customer is signed in through the session helper (registered there only if the
    // shared database lost it), logged out, and then used as an already-taken username.
    test('REG_005 (REQ-REG-005) Existing username is rejected', async ({ page }) => {
        const homePage = new HomePage(page);
        const registerPage = new RegisterPage(page);
        const menu = new AccountServicesMenuPage(page);
        const saved = parabankRegistrationData;

        await ensureParabankSession(page);
        await menu.clickLogOut();
        await registerPage.navigateToRegisterPage();
        await registerPage.verifyRegisterPageDisplayed();
        await registerPage.register({
            ...buildNewUser(),
            username: saved.username,
            password: saved.password,
            confirmPassword: saved.password
        });

        await expect(registerPage.usernameExistsError).toBeVisible();
        await expect(registerPage.errorMessages).toHaveText([parabankRegisterMessages.usernameExists]);
        await expect(menu.logOutLink).toHaveCount(0);
        await expect(page).toHaveURL(/\/register\.htm/);

        // Saved credentials still work, so nothing was overwritten.
        await homePage.openLoginPage();
        await homePage.login(saved.username, saved.password);
        await expect(page).toHaveURL(/\/overview\.htm/);
    });

});
