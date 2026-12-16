import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BookDetailPage } from './BookDetailPage';
import { CatalogPage } from './CatalogPage';
import { HeaderComponent } from './HeaderComponent';

export class HomePage extends BasePage {
  readonly header: HeaderComponent;
  readonly heroHeading: Locator;
  readonly heroSearchInput: Locator;
  readonly heroSearchButton: Locator;
  readonly featuredSection: Locator;
  readonly featuredCards: Locator;
  readonly carouselDots: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.heroHeading = page.getByRole('heading', { name: 'Мир книг ждёт вас!' });
    this.heroSearchInput = page.getByLabel('Найти книгу');
    this.heroSearchButton = page.getByRole('button', { name: 'Поиск' });
    this.featuredSection = page.locator('section.featured-section');
    this.featuredCards = page.locator('article.featured-card');
    this.carouselDots = page.getByRole('tab', { name: /Подборка/ });
  }

  async searchFromHero(query: string): Promise<CatalogPage> {
    await this.heroSearchInput.fill(query);
    await this.heroSearchButton.click();
    return new CatalogPage(this.page);
  }

  async openFeaturedBookByTitle(title: string): Promise<BookDetailPage> {
    await this.featuredSection.getByRole('button', { name: `Открыть книгу ${title}` }).click();
    return new BookDetailPage(this.page);
  }

  async addFeaturedBookToCart(title: string): Promise<this> {
    await this.featuredSection.getByRole('button', { name: `Добавить «${title}» в корзину` }).click();
    return this;
  }

  async selectCarouselDot(index: number): Promise<this> {
    await this.carouselDots.nth(index).click();
    return this;
  }
}
