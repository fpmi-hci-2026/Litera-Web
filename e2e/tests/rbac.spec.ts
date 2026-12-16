import { expect, test } from '@playwright/test';
import { AdminBooksPage } from '../pages/AdminBooksPage';
import { HomePage } from '../pages/HomePage';

test.describe('Role-Based Access Control (RBAC)', () => {
  test('@regression DEF-004 guest navigating directly to /admin sees login prompt', async ({ page }) => {
    const adminPage = await new AdminBooksPage(page).openAdmin();
    await expect(adminPage.loginPrompt).toBeVisible();
    await expect(adminPage.loginAsAdminButton).toBeVisible();
  });

  test.describe('Customer role', () => {
    test.use({ storageState: 'e2e/.auth/customer.json' });

    test('@regression DEF-004 customer navigating directly to /admin sees 403 access denied', async ({ page }) => {
      const adminPage = await new AdminBooksPage(page).openAdmin();
      await expect(adminPage.accessDeniedAlert).toBeVisible();
      await expect(adminPage.accessDeniedAlert).toContainText('Доступ запрещён (403)');
    });

    test('customer does not see admin nav link and can return home from 403 page', async ({ page }) => {
      const home = await new HomePage(page).open('/');
      await expect(home.header.getAdminNavLink()).toHaveCount(0);

      const adminPage = await new AdminBooksPage(page).openAdmin();
      const returnedHome = await adminPage.returnHomeFromDenied();
      await expect(returnedHome.heroHeading).toBeVisible();
    });
  });

  test.describe('Admin role', () => {
    test.use({ storageState: 'e2e/.auth/admin.json' });

    test('@regression DEF-004 admin sees admin nav link on desktop and accesses /admin panel', async ({ page }) => {
      const home = await new HomePage(page).open('/');
      if (!home.isMobileViewport()) {
        await expect(home.header.getAdminNavLink()).toBeVisible();
      }
      const adminPage = await home.header.goToAdmin();
      await expect(adminPage.container).toBeVisible();
      await expect(adminPage.booksTable).toBeVisible();
    });
  });
});
