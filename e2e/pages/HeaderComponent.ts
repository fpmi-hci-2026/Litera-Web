import { Locator, Page } from '@playwright/test';
import { AuthModal } from './AuthModal';
import { AdminBooksPage } from './AdminBooksPage';
import { CartPage } from './CartPage';
import { CatalogPage } from './CatalogPage';
import { HomePage } from './HomePage';

export class HeaderComponent {
  readonly page: Page;
  readonly header: Locator;
  readonly desktopNav: Locator;
  readonly mobileNav: Locator;
  readonly logoButton: Locator;
  readonly notificationsButton: Locator;
  readonly notificationsPopover: Locator;
  readonly cartButton: Locator;
  readonly cartBadge: Locator;
  readonly profileButton: Locator;
  readonly userEmailLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.locator('header.site-header');
    this.desktopNav = page.getByRole('navigation', { name: 'Основная навигация' });
    this.mobileNav = page.getByRole('navigation', { name: 'Мобильная навигация' });
    this.logoButton = page.getByRole('button', { name: 'Litera — На главную' });
    this.notificationsButton = page.getByRole('button', { name: 'Уведомления' });
    this.notificationsPopover = page.getByRole('dialog', { name: 'Список уведомлений' });
    this.cartButton = page.getByRole('button', { name: 'Открыть корзину' });
    this.cartBadge = page.getByTestId('header-cart-badge');
    this.profileButton = page.getByRole('button', { name: 'Профиль пользователя' });
    this.userEmailLabel = this.profileButton.locator('.user-email');
  }

  private isMobile(): boolean {
    const vp = this.page.viewportSize();
    return Boolean(vp && vp.width <= 768);
  }

  async goToHome(): Promise<HomePage> {
    if (this.isMobile()) {
      await this.mobileNav.getByRole('button', { name: /Главная/ }).click();
    } else {
      await this.desktopNav.getByRole('button', { name: 'Главная' }).click();
    }
    return new HomePage(this.page);
  }

  async goToCatalog(): Promise<CatalogPage> {
    if (this.isMobile()) {
      await this.mobileNav.getByRole('button', { name: /Каталог/ }).click();
    } else {
      await this.desktopNav.getByRole('button', { name: 'Каталог' }).click();
    }
    return new CatalogPage(this.page);
  }

  async goToCart(): Promise<CartPage> {
    await this.cartButton.click();
    return new CartPage(this.page);
  }

  async goToAdmin(): Promise<AdminBooksPage> {
    const adminBtn = this.desktopNav.getByRole('button', { name: 'Управление' });
    if (await adminBtn.isVisible()) {
      await adminBtn.click();
    } else {
      await this.page.goto('/admin', { waitUntil: 'domcontentloaded' });
    }
    return new AdminBooksPage(this.page);
  }

  async openAuthModal(): Promise<AuthModal> {
    await this.profileButton.click();
    return new AuthModal(this.page);
  }

  async toggleNotifications(): Promise<this> {
    await this.notificationsButton.click();
    return this;
  }

  getAdminNavLink(): Locator {
    return this.desktopNav.getByRole('button', { name: 'Управление' });
  }
}
