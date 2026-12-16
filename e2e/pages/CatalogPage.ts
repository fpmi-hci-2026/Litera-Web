import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BookDetailPage } from './BookDetailPage';
import { CartPage } from './CartPage';
import { HeaderComponent } from './HeaderComponent';

export class CatalogPage extends BasePage {
  readonly header: HeaderComponent;
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly inStockCheckbox: Locator;
  readonly sortSelect: Locator;
  readonly resetFiltersButton: Locator;
  readonly bookCards: Locator;
  readonly loadingIndicator: Locator;
  readonly errorBanner: Locator;
  readonly retryButton: Locator;
  readonly emptyState: Locator;
  readonly pagination: Locator;
  readonly prevPageButton: Locator;
  readonly nextPageButton: Locator;
  readonly floatingCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.heading = page.getByRole('heading', { name: 'Все книги — здесь' });
    this.searchInput = page.getByLabel('Поиск в каталоге');
    this.inStockCheckbox = page.getByLabel('Только в наличии');
    this.sortSelect = page.getByLabel('Сортировка книг');
    this.resetFiltersButton = page.getByRole('button', { name: 'Сбросить фильтры' });
    this.bookCards = page.locator('article.catalog-card');
    this.loadingIndicator = page.getByTestId('catalog-loading');
    this.errorBanner = page.getByTestId('catalog-error');
    this.retryButton = this.errorBanner.getByRole('button', { name: 'Повторить' });
    this.emptyState = page.locator('.catalog-empty').filter({ hasText: 'По вашему запросу книги не найдены.' });
    this.pagination = page.getByTestId('catalog-pagination');
    this.prevPageButton = this.pagination.getByRole('button', { name: 'Назад' });
    this.nextPageButton = this.pagination.getByRole('button', { name: 'Вперёд' });
    this.floatingCartButton = page.getByRole('button', { name: 'Перейти в корзину' });
  }

  async openCatalog(): Promise<this> {
    await this.open('/catalog');
    return this;
  }

  async search(query: string): Promise<this> {
    await this.searchInput.fill(query);
    return this;
  }

  async toggleCategory(label: 'Все' | 'Романы' | 'Переводы' | 'Детские книги' | 'Программирование'): Promise<this> {
    await pageLabelCheckbox(this.page, label).click();
    return this;
  }

  async setInStockOnly(checked: boolean): Promise<this> {
    await this.inStockCheckbox.setChecked(checked);
    return this;
  }

  async sortBy(value: 'popularity' | 'price_asc' | 'price_desc' | 'rating'): Promise<this> {
    await this.sortSelect.selectOption(value);
    return this;
  }

  async resetFilters(): Promise<this> {
    await this.resetFiltersButton.click();
    return this;
  }

  async goToPage(pageNumber: number): Promise<this> {
    await this.pagination.getByRole('button', { name: String(pageNumber), exact: true }).click();
    return this;
  }

  async goToNextPage(): Promise<this> {
    await this.nextPageButton.click();
    return this;
  }

  async goToPrevPage(): Promise<this> {
    await this.prevPageButton.click();
    return this;
  }

  async openBookByTitle(title: string): Promise<BookDetailPage> {
    await this.page.getByRole('button', { name: `Подробнее о книге ${title}` }).click();
    return new BookDetailPage(this.page);
  }

  async addBookToCartByTitle(title: string): Promise<this> {
    const card = this.bookCards.filter({ has: this.page.getByRole('heading', { name: title }) }).first();
    await card.getByRole('button', { name: 'В корзину' }).click();
    return this;
  }

  async openCartViaFab(): Promise<CartPage> {
    await this.floatingCartButton.click();
    return new CartPage(this.page);
  }
}

function pageLabelCheckbox(page: Page, label: string): Locator {
  return page.getByRole('group', { name: 'Фильтры категорий' }).getByLabel(label, { exact: true });
}
