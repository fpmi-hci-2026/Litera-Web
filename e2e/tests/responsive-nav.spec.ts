import { expect, test } from '@playwright/test';
import { AiAssistantPage } from '../pages/AiAssistantPage';
import { HomePage } from '../pages/HomePage';

test.describe('Responsive Navigation, Header, AI Widget & Info Pages', () => {
  test('header notifications popover toggles and logo navigates home', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    await home.header.toggleNotifications();
    await expect(home.header.notificationsPopover).toBeVisible();

    await home.header.toggleNotifications();
    await expect(home.header.notificationsPopover).toBeHidden();

    const catalog = await home.header.goToCatalog();
    await expect(catalog.heading).toBeVisible();

    await home.header.logoButton.click();
    await expect(home.heroHeading).toBeVisible();
  });

  test('desktop nav vs mobile bottom nav visibility matches viewport width', async ({ page }) => {
    const home = await new HomePage(page).open('/');
    if (home.isMobileViewport()) {
      await expect(home.header.desktopNav).toBeHidden();
      await expect(home.header.mobileNav).toBeVisible();
    } else {
      await expect(home.header.desktopNav).toBeVisible();
      await expect(home.header.mobileNav).toBeHidden();
    }
  });

  test('AI Assistant widget opens, answers quick prompt, and switches to MCP tab', async ({ page }) => {
    await new HomePage(page).open('/');
    const ai = new AiAssistantPage(page);

    await ai.open();
    await expect(ai.panel).toBeVisible();

    await ai.clickQuickPrompt('Сколько стоит доставка?');
    await expect(ai.messagesContainer).toContainText('5,00 Br');

    await ai.switchToMcpTab();
    await expect(ai.mcpGuidePanel).toBeVisible();
    await expect(ai.mcpGuidePanel).toContainText('litera-bookstore-mcp-server');

    await ai.close();
    await expect(ai.panel).toBeHidden();
  });

  test('informational routes (/about, /delivery, /sellers) render without errors', async ({ page }) => {
    for (const route of ['/about', '/delivery', '/sellers']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible();
    }
  });
});
