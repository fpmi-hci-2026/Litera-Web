import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CatalogPage } from './CatalogPage';
import { HeaderComponent } from './HeaderComponent';

export class BookDetailPage extends BasePage {
  readonly header: HeaderComponent;
  readonly backButton: Locator;
  readonly titleHeading: Locator;
  readonly authorText: Locator;
  readonly readFragmentButton: Locator;
  readonly orderOnlineButton: Locator;
  readonly langToggleButton: Locator;
  readonly priceLabel: Locator;
  readonly branchesStockList: Locator;
  readonly readerDialog: Locator;
  readonly readerCloseButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.backButton = page.getByRole('button', { name: '← Назад в каталог' });
    this.titleHeading = page.locator('h1.book-detail-title');
    this.authorText = page.locator('p.book-detail-author');
    this.readFragmentButton = page.getByRole('button', { name: 'Читать фрагмент' });
    this.orderOnlineButton = page.getByRole('button', { name: 'Заказать онлайн' });
    this.langToggleButton = page.locator('button.lang-toggle-btn');
    this.priceLabel = page.locator('.book-detail-price');
    this.branchesStockList = page.locator('ul.book-branches-list');
    this.readerDialog = page.getByRole('dialog').filter({ hasText: 'Фрагмент' });
    this.readerCloseButton = this.readerDialog.getByRole('button', { name: /Закрыть/i });
  }

  async backToCatalog(): Promise<CatalogPage> {
    await this.backButton.click();
    return new CatalogPage(this.page);
  }

  async addToCart(): Promise<this> {
    await this.orderOnlineButton.click();
    return this;
  }

  async openReader(): Promise<this> {
    await this.readFragmentButton.click();
    return this;
  }

  async toggleOriginalLanguage(): Promise<this> {
    await this.langToggleButton.click();
    return this;
  }
}
