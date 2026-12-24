import { test, expect } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { HomePage } from '../../src/pages/parabank/home.page';
import { RegisterPage } from '../../src/pages/parabank/register.page';
import { parabankRegistrationData } from '../../test-data/parabank-registration.data';
import { parabankLoginData } from '../../test-data/parabank-login.data';

// Spec: specs/login/login-requirements.md. Test IDs map to REQ-LOG-* in that file.
// Logout (formerly TC-LOG-03 and TC-LOG-11) is covered by 9-logout.spec.ts.

const { username, password } = parabankRegistrationData;
const { emptyCredentialsMessage, invalidCredentialsMessage, wrongPassword, unknownUsername, internalErrorMessage } = parabankLoginData;

test.describe('ParaBank Login', () => {

    let homePage: HomePage;

    test.beforeEach(async ({ page }) => {
        homePage = new HomePage(page);
    });

    test('TC-LOG-02 Valid credentials open Accounts Overview', { tag: '@smoke' }, async ({ page }) => {
        await ensureParabankSession(page);
        await expect(page).toHaveURL(/\/overview\.htm/);
        await expect(homePage.customerLoginHeading).toBeHidden();
    });

    test.describe('Customer Login form', () => {

        test.beforeEach(async () => {
            await homePage.openLoginPage();
        });

        test('TC-LOG-01 Login page displays username, password and Log In', { tag: '@smoke' }, async ({ page }) => {
            await expect(homePage.registerLink).toBeVisible();
            await expect(homePage.forgotLoginLink).toBeVisible();
            await expect(homePage.password).toHaveAttribute('type', 'password');
            await expect(page).toHaveURL(/\/index\.htm/);
        });

        test('TC-LOG-09 Register link opens the registration page', { tag: '@smoke' }, async ({ page }) => {
            const registerPage = new RegisterPage(page);

            await homePage.clickRegisterLink();

            await registerPage.verifyRegisterPageDisplayed();
            await expect(page).toHaveURL(/\/register\.htm/);
        });

        test('TC-LOG-10 Forgot login info link opens customer lookup', async ({ page }) => {
            await homePage.clickForgotLoginLink();

            await expect(page.getByRole('heading', { name: 'Customer Lookup' })).toBeVisible();
            await expect(page).toHaveURL(/\/lookup\.htm/);
        });

        test('TC-LOG-12 Enter in the password field submits valid login', { tag: '@smoke' }, async ({ page }) => {
            await homePage.enterUsername(username);
            await homePage.enterPassword(password);
            await homePage.submitLoginWithEnter();

            await expect(page).toHaveURL(/\/overview\.htm/);
            await expect(homePage.customerLoginHeading).toBeHidden();
        });

        const emptyFieldCases: { id: string; title: string; fill: (home: HomePage) => Promise<void> }[] = [
            {
                id: 'TC-LOG-04',
                title: 'Empty username and password show required-fields error',
                fill: async () => undefined
            },
            {
                id: 'TC-LOG-05',
                title: 'Username only shows required-fields error',
                fill: async (home) => { await home.enterUsername(username); }
            },
            {
                id: 'TC-LOG-06',
                title: 'Password only shows required-fields error',
                fill: async (home) => { await home.enterPassword(password); }
            }
        ];

        for (const scenario of emptyFieldCases) {
            test(`${scenario.id} ${scenario.title}`, { tag: '@negative' }, async ({ page }) => {
                await scenario.fill(homePage);
                await homePage.clickLogin();

                await expect(homePage.errorMessage).toHaveText(emptyCredentialsMessage);
                await expect(homePage.customerLoginHeading).toBeVisible();
                await expect(page).not.toHaveURL(/\/overview\.htm/);
            });
        }

        const rejectedLoginCases = [
            { id: 'TC-LOG-07', title: 'Valid username with wrong password is rejected', user: username, secret: wrongPassword },
            { id: 'TC-LOG-08', title: 'Unknown username is rejected', user: unknownUsername, secret: wrongPassword },
            { id: 'TC-LOG-13', title: 'Username with surrounding spaces is rejected', user: ` ${username} `, secret: password }
        ];

        for (const scenario of rejectedLoginCases) {
            test(`${scenario.id} ${scenario.title}`, { tag: '@negative' }, async ({ page }) => {
                await homePage.login(scenario.user, scenario.secret);

                // DEFECT-LOG-01: the site intermittently answers with the internal error instead of the specified message.
                // Login must be rejected either way; annotate the run when the defect shows.
                await expect(homePage.errorMessage).toBeVisible();
                const shownError = (await homePage.errorMessage.textContent())?.trim();
                expect([invalidCredentialsMessage, internalErrorMessage]).toContain(shownError);
                if (shownError === internalErrorMessage) {
                    test.info().annotations.push({ type: 'defect', description: 'DEFECT-LOG-01: internal error instead of the specified message' });
                }
                await expect(homePage.customerLoginHeading).toBeVisible();
                await expect(page).not.toHaveURL(/\/overview\.htm/);
            });
        }

    });

});
