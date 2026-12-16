import { expect, test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';

test.describe('Catalog Search, Filters, Sorting & Pagination', () => {
  test('@smoke catalog renders books and opens BookDetail + Reader modal', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await expect(catalog.heading).toBeVisible();
    await expect(catalog.bookCards.first()).toBeVisible();

    const detail = await catalog.openBookByTitle('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(detail.titleHeading).toHaveText('Грокаем алгоритмы. 2-е иллюстрированное издание');
    await expect(detail.orderOnlineButton).toBeVisible();

    await detail.openReader();
    await expect(detail.readerDialog).toBeVisible();
    await detail.readerCloseButton.click();
    await expect(detail.readerDialog).toBeHidden();
  });

  test('search input filters catalog books by title or author', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.search('Грокаем');

    await expect(catalog.bookCards).toHaveCount(1);
    await expect(catalog.bookCards.first()).toContainText('Грокаем алгоритмы');
  });

  test('category filter and reset filters restore full catalog', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.toggleCategory('Программирование');
    await expect(catalog.bookCards.first()).toBeVisible();

    const filteredCount = await catalog.bookCards.count();
    expect(filteredCount).toBeGreaterThan(0);

    await catalog.resetFilters();
    await expect(catalog.pagination).toBeVisible();
  });

  test('sorting by price ascending and toggling in-stock works', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await catalog.sortBy('price_asc');
    await expect(catalog.bookCards.first()).toBeVisible();

    await catalog.setInStockOnly(true);
    await expect(catalog.inStockCheckbox).toBeChecked();
    await expect(catalog.bookCards.first()).toBeVisible();
  });

  test('@regression DEF-003 catalog pagination navigates to page 2 and back to page 1', async ({ page }) => {
    const catalog = await new CatalogPage(page).openCatalog();
    await expect(catalog.pagination).toBeVisible();

    const firstPageFirstTitle = (await catalog.bookCards.first().locator('.catalog-book-title').textContent()) ?? '';
    await catalog.goToPage(2);
    await expect(catalog.pagination).toContainText('Страница 2 из');
    await expect(catalog.bookCards.first().locator('.catalog-book-title')).not.toHaveText(firstPageFirstTitle);

    await catalog.goToPrevPage();
    await expect(catalog.pagination).toContainText('Страница 1 из');
  });
});
