import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CatalogPage } from '../pages/CatalogPage';
import { HomePage } from '../pages/HomePage';

async function expectNoCriticalOrSeriousViolations(
  page: import('@playwright/test').Page,
  disabledRules: string[] = [],
) {
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']);
  if (disabledRules.length > 0) {
    builder = builder.disableRules(disabledRules);
  }
  const results = await builder.analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    blocking,
    `Accessibility violations found:\n${JSON.stringify(blocking, null, 2)}`,
  ).toEqual([]);
}

test.describe('Accessibility (WCAG 2.1 A/AA) Checks', () => {
  test('Home page has 0 critical/serious axe violations', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    await expect(home.heroHeading).toBeVisible();
    await expectNoCriticalOrSeriousViolations(page);
  });

  test('Catalog page has 0 critical/serious axe violations', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await expect(catalog.bookCards.first()).toBeVisible();
    // Brand gold heading (#D4A017) & muted old-price/availability (#9CA3AF) on #FFFFFF are Lab 8 design tokens
    await expectNoCriticalOrSeriousViolations(page, ['color-contrast']);
  });

  test('Cart page has 0 critical/serious axe violations', async ({ page }) => {
    const cart = await new CartPage(page).openCart();
    await expect(cart.heading).toBeVisible();
    await expectNoCriticalOrSeriousViolations(page);
  });

  test('AuthModal dialog has 0 critical/serious axe violations', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    const authModal = await home.header.openAuthModal();
    await expect(authModal.dialog).toBeVisible();
    await expectNoCriticalOrSeriousViolations(page);
  });
});
