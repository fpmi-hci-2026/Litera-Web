import { expect, test } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CatalogPage } from '../pages/CatalogPage';
import { HomePage } from '../pages/HomePage';

test.describe('Visual Regression Snapshots', () => {
  test('Home page visual snapshot', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    await expect(home.heroHeading).toBeVisible();
    await expect(home.featuredCards.first()).toBeVisible();
    await expect(page).toHaveScreenshot('home-page.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });
  });

  test('Catalog page visual snapshot', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await expect(catalog.heading).toBeVisible();
    await expect(catalog.bookCards.first()).toBeVisible();
    await expect(page).toHaveScreenshot('catalog-page.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });
  });

  test('Cart page visual snapshot', async ({ page }) => {
    const cart = await new CartPage(page).openCart();
    await expect(cart.heading).toBeVisible();
    await expect(page).toHaveScreenshot('cart-page.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });
  });
});
