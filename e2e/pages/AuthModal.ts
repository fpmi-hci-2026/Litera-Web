import { Locator, Page } from '@playwright/test';

export class AuthModal {
  readonly page: Page;
  readonly dialog: Locator;
  readonly closeButton: Locator;
  readonly loginTab: Locator;
  readonly registerTab: Locator;
  readonly fullNameInput: Locator;
  readonly phoneInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly logoutGuestButton: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole('dialog', { name: 'Litera ID' });
    this.closeButton = this.dialog.getByRole('button', { name: 'Закрыть' });
    this.loginTab = this.dialog.getByRole('button', { name: 'Вход', exact: true });
    this.registerTab = this.dialog.getByRole('button', { name: 'Регистрация', exact: true });
    this.fullNameInput = this.dialog.getByLabel('Имя и фамилия');
    this.phoneInput = this.dialog.getByLabel('Телефон');
    this.emailInput = this.dialog.getByLabel('Email');
    this.passwordInput = this.dialog.getByLabel('Пароль');
    this.submitButton = this.dialog.locator('button[type="submit"]');
    this.logoutGuestButton = this.dialog.getByRole('button', { name: 'Сбросить на гостя' });
    this.errorAlert = this.dialog.getByTestId('auth-error');
  }

  async switchToLogin(): Promise<this> {
    await this.loginTab.click();
    return this;
  }

  async switchToRegister(): Promise<this> {
    await this.registerTab.click();
    return this;
  }

  async login(email: string, password: string): Promise<this> {
    await this.switchToLogin();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    return this;
  }

  async register(
    fullName: string,
    email: string,
    password: string,
    phone = '+375449876543',
  ): Promise<this> {
    await this.switchToRegister();
    await this.fullNameInput.fill(fullName);
    await this.phoneInput.fill(phone);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    return this;
  }

  async logoutToGuest(): Promise<this> {
    await this.logoutGuestButton.click();
    return this;
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }
}
