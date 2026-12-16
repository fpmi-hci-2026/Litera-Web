import { expect, test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';
import { HomePage } from '../pages/HomePage';

test.describe('Forms Client-Side Validation', () => {
  test('AuthModal validates invalid email format', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.login('not-an-email', 'SecretPassword123!');
    await expect(authModal.errorAlert).toHaveText('Введите корректный email.');
  });

  test('AuthModal validates minimum password length', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.login('customer@litera.by', '123');
    await expect(authModal.errorAlert).toHaveText('Пароль должен содержать не менее 6 символов.');
  });

  test('AuthModal registration validates minimum full name length', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();

    await authModal.register('A', 'new.user@litera.by', 'SecretPassword123!');
    await expect(authModal.errorAlert).toHaveText('Введите имя и фамилию (не менее 2 символов).');
  });

  test('@regression DEF-002 Cart checkout rejects short recipient name', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(catalog.header.cartBadge).toHaveText('1');
    const cart = await catalog.header.goToCart();

    await cart.fillRecipient('А', '+375449876543');
    await cart.submitOrder();

    await expect(cart.checkoutError).toHaveText('Укажите имя получателя (не менее 2 символов).');
  });

  test('@regression DEF-002 Cart checkout rejects invalid phone and empty courier address', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(catalog.header.cartBadge).toHaveText('1');
    const cart = await catalog.header.goToCart();

    await cart.fillRecipient('Анна Савицкая', '123');
    await cart.submitOrder();
    await expect(cart.checkoutError).toContainText('Укажите корректный номер телефона');

    await cart.selectCourierDelivery('   ');
    await cart.fillRecipient('Анна Савицкая', '+375449876543');
    await cart.submitOrder();
    await expect(cart.checkoutError).toHaveText('Укажите адрес доставки для курьера.');
  });
});
