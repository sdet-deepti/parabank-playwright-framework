import { test, expect, Page } from '@playwright/test';

import { ensureParabankSession } from '../../src/utils/parabank-session';
import { HomePage } from '../../src/pages/parabank/home.page';
import { AccountPage } from '../../src/pages/parabank/account.page';
import { AccountServicesMenuPage } from '../../src/pages/parabank/account-services.menu.page';
import { parabankRegistrationData } from '../../test-data/parabank-registration.data';
import { logoutData } from '../../test-data/logout.data';

// Spec: specs/logout/logout-requirements.md (LO_001 to LO_011 map to REQ-LO-001 to REQ-LO-011).
// Every test signs in for itself, so each can run alone. Nothing here changes account data, so the file is parallel-safe.

const { loginUrlPattern, loggedOutPanelError, protectedPages } = logoutData;

// Opens a protected page while logged out: login form shown, service heading absent, signed-in chrome absent.
async function expectBlockedWhenLoggedOut(page: Page, path: string, heading: string): Promise<void> {
    const home = new HomePage(page);
    const menu = new AccountServicesMenuPage(page);

    await page.goto(path);

    await home.verifyLoginPageDisplayed();
    await expect(page.getByRole('heading', { name: heading })).toHaveCount(0);
    await expect(menu.logOutLink).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(path.replace('.', '\\.')));
}

test.describe('ParaBank Logout', () => {

    let home: HomePage;
    let menu: AccountServicesMenuPage;

    test.beforeEach(async ({ page }) => {
        home = new HomePage(page);
        menu = new AccountServicesMenuPage(page);
        await ensureParabankSession(page);
    });

    // REQ-LO-001
    test('LO_001 (REQ-LO-001) Log Out is visible when signed in', async ({ page }) => {
        await expect(page).toHaveURL(/\/overview\.htm/);
        await expect(menu.logOutLink).toBeVisible();
        await expect(home.customerLoginHeading).toBeHidden();
    });

    // REQ-LO-002
    test('LO_002 (REQ-LO-002) Log Out returns to the login entry page', { tag: '@smoke' }, async ({ page }) => {
        await menu.clickLogOut();

        await expect(page).toHaveURL(loginUrlPattern);
    });

    // REQ-LO-003
    test('LO_003 (REQ-LO-003) Customer Login form is shown after logout', { tag: '@smoke' }, async () => {
        await menu.clickLogOut();

        await home.verifyLoginPageDisplayed();
    });

    // REQ-LO-004
    test('LO_004 (REQ-LO-004) Log Out is hidden after logout', async () => {
        await menu.clickLogOut();
        await home.verifyLoginPageDisplayed();

        await expect(menu.logOutLink).toHaveCount(0);
    });

    // REQ-LO-005 (DEFECT-LOG-02: ParaBank keeps the URL and adds an internal error instead of redirecting)
    test('LO_005 (REQ-LO-005) Accounts Overview is blocked after logout', { tag: '@smoke' }, async ({ page }) => {
        await menu.clickLogOut();

        await expectBlockedWhenLoggedOut(page, protectedPages.overview.path, protectedPages.overview.heading);
        await expect(home.errorMessage).toHaveText(loggedOutPanelError);
    });

    // REQ-LO-006
    test('LO_006 (REQ-LO-006) Transfer Funds is blocked after logout', async ({ page }) => {
        await menu.clickLogOut();

        await expectBlockedWhenLoggedOut(page, protectedPages.transfer.path, protectedPages.transfer.heading);
    });

    // REQ-LO-007
    test('LO_007 (REQ-LO-007) Bill Pay is blocked after logout', async ({ page }) => {
        await menu.clickLogOut();

        await expectBlockedWhenLoggedOut(page, protectedPages.billPay.path, protectedPages.billPay.heading);
    });

    // REQ-LO-008 — after Back the browser may show the cached page, but the server session is gone: a reload proves it
    test('LO_008 (REQ-LO-008) Session is invalid after browser Back', async ({ page }) => {
        await page.goto(protectedPages.overview.path);
        await menu.clickLogOut();
        await home.verifyLoginPageDisplayed();

        await page.goBack();
        await expect(page).toHaveURL(/\/overview\.htm/);
        await page.reload();

        await home.verifyLoginPageDisplayed();
        await expect(page.getByRole('heading', { name: protectedPages.overview.heading })).toHaveCount(0);
        await expect(menu.logOutLink).toHaveCount(0);
    });

    // REQ-LO-009
    test('LO_009 (REQ-LO-009) Sign in again after logout', async ({ page }) => {
        await menu.clickLogOut();
        await home.verifyLoginPageDisplayed();

        await home.login(parabankRegistrationData.username, parabankRegistrationData.password);

        await new AccountPage(page).verifyAccountsOverviewDisplayed();
        await expect(menu.logOutLink).toBeVisible();
    });

    // REQ-LO-010
    test('LO_010 (REQ-LO-010) Opening logout.htm while logged out shows Customer Login', async ({ page }) => {
        await menu.clickLogOut();
        await home.verifyLoginPageDisplayed();

        await page.goto('logout.htm');

        await home.verifyLoginPageDisplayed();
        await expect(page).toHaveURL(loginUrlPattern);
        await expect(menu.logOutLink).toHaveCount(0);
    });

    // REQ-LO-011
    for (const [name, { path, heading }] of Object.entries({
        'Open New Account': protectedPages.openAccount,
        'Find Transactions': protectedPages.findTransactions,
        'Request Loan': protectedPages.requestLoan
    })) {
        test(`LO_011 (REQ-LO-011) ${name} is blocked after logout`, async ({ page }) => {
            await menu.clickLogOut();

            await expectBlockedWhenLoggedOut(page, path, heading);
        });
    }
});
