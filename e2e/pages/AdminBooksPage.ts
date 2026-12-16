import { Locator, Page } from '@playwright/test';
import { AuthModal } from './AuthModal';
import { BasePage } from './BasePage';
import { HeaderComponent } from './HeaderComponent';
import { HomePage } from './HomePage';

export interface AdminBookFormData {
  title: string;
  author: string;
  isbn: string;
  price: string;
  discountPrice?: string;
  format?: 'HARDCOVER' | 'PAPERBACK' | 'EBOOK' | 'AUDIOBOOK';
  description?: string;
}

export class AdminBooksPage extends BasePage {
  readonly header: HeaderComponent;
  readonly container: Locator;
  readonly loginPrompt: Locator;
  readonly loginAsAdminButton: Locator;
  readonly accessDeniedAlert: Locator;
  readonly goHomeFromDeniedButton: Locator;
  readonly errorAlert: Locator;
  readonly successStatus: Locator;
  readonly titleInput: Locator;
  readonly authorInput: Locator;
  readonly isbnInput: Locator;
  readonly formatSelect: Locator;
  readonly priceInput: Locator;
  readonly discountPriceInput: Locator;
  readonly descriptionInput: Locator;
  readonly createBookButton: Locator;
  readonly booksTable: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.container = page.getByTestId('admin-books-view');
    this.loginPrompt = page.getByTestId('admin-login-prompt');
    this.loginAsAdminButton = this.loginPrompt.getByRole('button', { name: 'Войти как администратор' });
    this.accessDeniedAlert = page.getByTestId('access-denied');
    this.goHomeFromDeniedButton = this.accessDeniedAlert.getByRole('button', { name: 'На главную' });
    this.errorAlert = page.getByTestId('admin-error');
    this.successStatus = page.getByTestId('admin-success');
    this.titleInput = page.getByLabel('Название');
    this.authorInput = page.getByLabel('Автор');
    this.isbnInput = page.getByLabel('ISBN');
    this.formatSelect = page.getByLabel('Формат');
    this.priceInput = page.getByLabel('Цена (BYN)');
    this.discountPriceInput = page.getByLabel('Цена со скидкой (необязательно)');
    this.descriptionInput = page.getByLabel('Описание');
    this.createBookButton = page.getByRole('button', { name: 'Создать книгу' });
    this.booksTable = page.locator('table.admin-books-table');
    this.tableRows = this.booksTable.locator('tbody tr');
  }

  async openAdmin(): Promise<this> {
    await this.open('/admin');
    return this;
  }

  async openAuthFromPrompt(): Promise<AuthModal> {
    await this.loginAsAdminButton.click();
    return new AuthModal(this.page);
  }

  async returnHomeFromDenied(): Promise<HomePage> {
    await this.goHomeFromDeniedButton.click();
    return new HomePage(this.page);
  }

  async createBook(data: AdminBookFormData): Promise<this> {
    await this.titleInput.fill(data.title);
    await this.authorInput.fill(data.author);
    await this.isbnInput.fill(data.isbn);
    if (data.format) {
      await this.formatSelect.selectOption(data.format);
    }
    await this.priceInput.fill(data.price);
    if (data.discountPrice !== undefined) {
      await this.discountPriceInput.fill(data.discountPrice);
    }
    if (data.description !== undefined) {
      await this.descriptionInput.fill(data.description);
    }
    await this.createBookButton.click();
    return this;
  }

  rowByBookTitle(title: string): Locator {
    return this.tableRows.filter({ hasText: title }).first();
  }

  async startEditBook(title: string): Promise<this> {
    await this.rowByBookTitle(title).getByRole('button', { name: 'Изменить' }).click();
    return this;
  }

  async saveEditedBook(updates: { title?: string; author?: string; price?: string }): Promise<this> {
    if (updates.title !== undefined) {
      await this.page.getByLabel('Редактировать название').fill(updates.title);
    }
    if (updates.author !== undefined) {
      await this.page.getByLabel('Редактировать автора').fill(updates.author);
    }
    if (updates.price !== undefined) {
      await this.page.getByLabel('Редактировать цену').fill(updates.price);
    }
    await this.page.getByRole('button', { name: 'Сохранить' }).click();
    return this;
  }

  async deleteBook(title: string): Promise<this> {
    await this.rowByBookTitle(title).getByRole('button', { name: 'Удалить' }).click();
    return this;
  }
}
