import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CatalogPage } from './CatalogPage';
import { HeaderComponent } from './HeaderComponent';

export class CartPage extends BasePage {
  readonly header: HeaderComponent;
  readonly heading: Locator;
  readonly emptyState: Locator;
  readonly goToCatalogButton: Locator;
  readonly cartItems: Locator;
  readonly pickupRadio: Locator;
  readonly courierRadio: Locator;
  readonly branchSelect: Locator;
  readonly addressInput: Locator;
  readonly contactNameInput: Locator;
  readonly contactPhoneInput: Locator;
  readonly paymentSelect: Locator;
  readonly totalRow: Locator;
  readonly checkoutError: Locator;
  readonly submitOrderButton: Locator;
  readonly orderConfirmation: Locator;
  readonly returnToCatalogButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.heading = page.getByRole('heading', { name: 'Ваша корзина' });
    this.emptyState = page.locator('.cart-empty-state');
    this.goToCatalogButton = page.getByRole('button', { name: 'Перейти в каталог' });
    this.cartItems = page.locator('article.cart-item-card');
    this.pickupRadio = page.getByRole('radio', { name: /Самовывоз из филиала/ });
    this.courierRadio = page.getByRole('radio', { name: /Курьерская доставка/ });
    this.branchSelect = page.getByLabel('Выберите филиал самовывоза');
    this.addressInput = page.getByLabel('Адрес доставки');
    this.contactNameInput = page.getByLabel('Имя получателя');
    this.contactPhoneInput = page.getByLabel('Телефон');
    this.paymentSelect = page.getByLabel('Способ оплаты');
    this.totalRow = page.getByTestId('cart-total');
    this.checkoutError = page.getByTestId('checkout-error');
    this.submitOrderButton = page.getByRole('button', { name: 'Оформить заказ' });
    this.orderConfirmation = page.getByTestId('order-confirmation');
    this.returnToCatalogButton = page.getByRole('button', { name: 'Вернуться в каталог' });
  }

  async openCart(): Promise<this> {
    await this.open('/cart');
    return this;
  }

  async goToCatalogFromEmpty(): Promise<CatalogPage> {
    await this.goToCatalogButton.click();
    return new CatalogPage(this.page);
  }

  async increaseQuantity(bookTitle: string): Promise<this> {
    await this.page.getByRole('button', { name: `Увеличить количество ${bookTitle}` }).click();
    return this;
  }

  async decreaseQuantity(bookTitle: string): Promise<this> {
    await this.page.getByRole('button', { name: `Уменьшить количество ${bookTitle}` }).click();
    return this;
  }

  async removeItem(bookTitle: string): Promise<this> {
    await this.page.getByRole('button', { name: `Удалить ${bookTitle} из корзины` }).click();
    return this;
  }

  async selectPickupDelivery(): Promise<this> {
    await this.pickupRadio.check();
    return this;
  }

  async selectCourierDelivery(address?: string): Promise<this> {
    await this.courierRadio.check();
    if (address !== undefined) {
      await this.addressInput.fill(address);
    }
    return this;
  }

  async fillRecipient(name: string, phone: string): Promise<this> {
    await this.contactNameInput.fill(name);
    await this.contactPhoneInput.fill(phone);
    return this;
  }

  async selectPaymentMethod(method: 'CARD_ONLINE' | 'SBP' | 'CASH_ON_DELIVERY'): Promise<this> {
    await this.paymentSelect.selectOption(method);
    return this;
  }

  async submitOrder(): Promise<this> {
    await this.submitOrderButton.click();
    return this;
  }

  getItemQuantityLocator(bookId: string): Locator {
    return this.page.getByTestId(`qty-${bookId}`);
  }
}
