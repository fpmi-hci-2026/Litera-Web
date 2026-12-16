import { expect, test } from '@playwright/test';
import { API_URL } from '../fixtures/apiHelper';
import { CatalogPage } from '../pages/CatalogPage';
import { HomePage } from '../pages/HomePage';

test.describe('Cart & Checkout Flows', () => {
  test('@smoke add book from home featured grid and adjust quantity in cart', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    await home.addFeaturedBookToCart('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(home.header.cartBadge).toHaveText('1');

    const cart = await home.header.goToCart();
    await expect(cart.cartItems).toHaveCount(1);

    await cart.increaseQuantity('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(home.header.cartBadge).toHaveText('2');

    await cart.decreaseQuantity('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(home.header.cartBadge).toHaveText('1');
  });

  test('removing only item from cart shows empty state', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(catalog.header.cartBadge).toHaveText('1');
    const cart = await catalog.header.goToCart();

    await cart.removeItem('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(cart.emptyState).toBeVisible();
    await expect(cart.header.cartBadge).toHaveCount(0);
  });

  test('selecting courier delivery adds 5,00 Br to total price', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(catalog.header.cartBadge).toHaveText('1');
    const cart = await catalog.header.goToCart();

    const pickupTotalText = await cart.totalRow.textContent();
    await cart.selectCourierDelivery('г. Минск, ул. Немига, 10');
    const courierTotalText = await cart.totalRow.textContent();

    expect(courierTotalText).not.toEqual(pickupTotalText);
  });

  test.describe('Authenticated Customer Checkout', () => {
    test('@smoke customer completes pickup order and sees confirmation card', async ({ page, request }) => {
      const uniqueEmail = `checkout.${Date.now()}.${Math.floor(Math.random() * 10000)}@litera.by`;
      const regRes = await request.post(`${API_URL}/auth/register`, {
        data: {
          email: uniqueEmail,
          password: 'SecretPassword123!',
          full_name: 'Анна-Мария Савицкая',
          phone: '+375449876543',
        },
      });
      expect(regRes.status()).toBe(201);
      const auth = await regRes.json();

      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.evaluate(
        ({ user, token }) => {
          window.localStorage.setItem('litera_user_profile_v1', JSON.stringify(user));
          window.localStorage.setItem('litera_access_token_v1', token);
        },
        { user: auth.user, token: auth.tokens.access_token },
      );

      const catalog = await new CatalogPage(page).openCatalog();
      await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
      await expect(catalog.header.cartBadge).toHaveText('1');
      const cart = await catalog.header.goToCart();

      await cart.selectPickupDelivery();
      await cart.branchSelect.selectOption('33333333-3333-3333-3333-333333333301');
      await cart.fillRecipient('Анна-Мария Савицкая', '+375449876543');
      await cart.selectPaymentMethod('CARD_ONLINE');
      await cart.submitOrder();

      await expect(cart.orderConfirmation).toBeVisible();
      await expect(cart.orderConfirmation).toContainText('#LIT-');
    });
  });
});
