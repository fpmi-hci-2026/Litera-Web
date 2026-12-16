import { expect, test } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CatalogPage } from '../pages/CatalogPage';

test.describe('UI States: Loading, Empty, Error & Retry', () => {
  test('@regression DEF-003 catalog 500 server error shows error state and retry recovers', async ({ page }) => {
    let failCatalog = true;
    await page.route('**/api/v1/books?**', async (route) => {
      if (failCatalog) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Internal Server Error' }),
        });
      } else {
        await route.continue();
      }
    });

    const catalog = await new CatalogPage(page).openCatalog();
    await expect(catalog.errorBanner).toBeVisible();
    await expect(catalog.retryButton).toBeVisible();

    failCatalog = false;
    await catalog.retryButton.click();
    await expect(catalog.errorBanner).toBeHidden();
    await expect(catalog.bookCards.first()).toBeVisible();
  });

  test('catalog empty search state renders message and reset restores books', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.search('NonExistentBookTitleXYZ12345');

    await expect(catalog.emptyState).toBeVisible();
    await page.getByRole('button', { name: 'Показать все книги' }).click();
    await expect(catalog.bookCards.first()).toBeVisible();
  });

  test('cart empty state renders message and navigates to catalog', async ({ page }) => {
    const cart = await new CartPage(page).openCart();
    await expect(cart.emptyState).toBeVisible();

    const catalog = await cart.goToCatalogFromEmpty();
    await expect(catalog.heading).toBeVisible();
  });

  test('@regression DEF-002 cart checkout 500 error displays alert without clearing cart', async ({ page }) => {
    await page.route('**/api/v1/orders', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Ошибка создания заказа на сервере' }),
        });
      } else {
        await route.continue();
      }
    });

    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.addBookToCartByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(catalog.header.cartBadge).toHaveText('1');
    const cart = await catalog.header.goToCart();

    await cart.fillRecipient('Анна Савицкая', '+375449876543');
    await cart.submitOrder();

    await expect(cart.checkoutError).toBeVisible();
    await expect(cart.checkoutError).toContainText('Ошибка создания заказа на сервере');
    await expect(cart.cartItems).toHaveCount(1);
  });
});
