import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(path = '/'): Promise<this> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    return this;
  }

  async reload(): Promise<this> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    return this;
  }

  getToast(): Locator {
    return this.page.locator('.toast-banner, [role="status"]').first();
  }

  getCurrentPath(): string {
    return new URL(this.page.url()).pathname;
  }

  isMobileViewport(): boolean {
    const vp = this.page.viewportSize();
    return Boolean(vp && vp.width <= 768);
  }
}
