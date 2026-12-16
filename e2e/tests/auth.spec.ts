import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, CUSTOMER_EMAIL, CUSTOMER_PASSWORD } from '../fixtures/apiHelper';
import { HomePage } from '../pages/HomePage';

test.describe('Authentication & Litera ID', () => {
  test('@smoke customer can log in via AuthModal and see profile email', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();
    await expect(authModal.dialog).toBeVisible();

    await authModal.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    await expect(authModal.dialog).toBeHidden();
    await expect(home.header.userEmailLabel).toHaveText(CUSTOMER_EMAIL);
  });

  test('@regression DEF-001 invalid credentials show 401 error in AuthModal', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.login(ADMIN_EMAIL, 'WrongPassword999!');
    await expect(authModal.errorAlert).toBeVisible();
    await expect(authModal.errorAlert).toContainText(/Неверный email или пароль/i);
  });

  test('@regression DEF-001 registering existing email shows 409 conflict error in AuthModal', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.register('Existing User', CUSTOMER_EMAIL, 'ValidPass123!');
    await expect(authModal.errorAlert).toBeVisible();
    await expect(authModal.errorAlert).toContainText(/уже существует/i);
  });

  test('new customer can register and reset back to guest', async ({ page }) => {
    const uniqueEmail = `e2e.user.${Date.now()}.${Math.floor(Math.random() * 1000)}@litera.by`;
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.register('Тестовый Покупатель', uniqueEmail, 'StrongPass123!');
    await expect(authModal.dialog).toBeHidden();
    await expect(home.header.userEmailLabel).toHaveText(uniqueEmail);

    const reopenedModal = await home.header.openAuthModal();
    await reopenedModal.logoutToGuest();
    await expect(reopenedModal.dialog).toBeHidden();
    await expect(home.header.userEmailLabel).not.toHaveText(uniqueEmail);
  });
});
