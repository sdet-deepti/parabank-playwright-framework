import { Page, expect } from '@playwright/test';
import { HomePage } from '../pages/parabank/home.page';
import { RegisterPage } from '../pages/parabank/register.page';
import { AccountPage } from '../pages/parabank/account.page';
import { AccountServicesMenuPage } from '../pages/parabank/account-services.menu.page';
import { parabankRegistrationData } from '../../test-data/parabank-registration.data';
import { isUserRegistered, saveRegistrationState } from './registration-state';

async function registerOnceIfNeeded(
    homePage: HomePage,
    registerPage: RegisterPage,
    menu: AccountServicesMenuPage
): Promise<void> {

    await homePage.clickRegisterLink();
    await registerPage.verifyRegisterPageDisplayed();
    await registerPage.register(parabankRegistrationData);

    if (await registerPage.usernameExistsError.isVisible()) {
        saveRegistrationState();
        return;
    }

    await expect(registerPage.successMessage).toBeVisible();
    saveRegistrationState();

    await menu.clickLogOut();
    await homePage.verifyLoginPageDisplayed();
}

// Log in with test-data credentials. If that fails (first run, or the shared DB was reset), register once and retry.
export async function ensureParabankSession(page: Page): Promise<void> {

    const homePage = new HomePage(page);
    const registerPage = new RegisterPage(page);
    const menu = new AccountServicesMenuPage(page);
    const overviewPage = new AccountPage(page);

    const { username, password } = parabankRegistrationData;

    // Returns the login error text, or null when login succeeded.
    const tryLogin = async (): Promise<string | null> => {
        if (await homePage.loginAndWaitForOutcome(username, password)) {
            return null;
        }

        await expect(homePage.errorMessage).toBeVisible();
        return (await homePage.errorMessage.textContent())?.trim() ?? 'unknown login error';
    };

    await homePage.openLoginPage();

    let loginError: string | null = isUserRegistered() ? await tryLogin() : 'not registered yet';

    // Self-heal: the shared ParaBank DB is reset now and then, which deletes the saved user.
    if (loginError !== null) {
        await homePage.openLoginPage();
        await registerOnceIfNeeded(homePage, registerPage, menu);
        await homePage.openLoginPage();
        loginError = await tryLogin();
    }

    expect(loginError, `Login failed for "${username}": ${loginError}`).toBeNull();
    await overviewPage.verifyAccountsOverviewDisplayed();
}

// For the shared-session specs (one login in beforeAll): the public site occasionally fails the first login, so retry.
export async function ensureParabankSessionWithRetry(page: Page, maxAttempts = 3): Promise<void> {
    for (let attempt = 1; ; attempt++) {
        try {
            await ensureParabankSession(page);
            return;
        } catch (error) {
            if (attempt >= maxAttempts) {
                throw error;
            }
            await page.goto('/');
        }
    }
}
