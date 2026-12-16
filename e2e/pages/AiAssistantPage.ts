import { Locator, Page } from '@playwright/test';

export class AiAssistantPage {
  readonly page: Page;
  readonly launcherButton: Locator;
  readonly panel: Locator;
  readonly closeButton: Locator;
  readonly chatTab: Locator;
  readonly mcpTab: Locator;
  readonly chatInput: Locator;
  readonly sendButton: Locator;
  readonly messagesContainer: Locator;
  readonly mcpGuidePanel: Locator;
  readonly copyMcpButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.launcherButton = page.getByTestId('ai-launcher-btn');
    this.panel = page.getByTestId('ai-assistant-panel');
    this.closeButton = page.getByRole('button', { name: 'Закрыть ИИ-ассистент' });
    this.chatTab = this.panel.getByRole('tab', { name: 'AI-чат' });
    this.mcpTab = this.panel.getByRole('tab', { name: 'Подключение MCP' });
    this.chatInput = page.getByLabel('Вопрос для Litera AI');
    this.sendButton = this.panel.getByRole('button', { name: 'Отправить' });
    this.messagesContainer = this.panel.locator('.ai-messages');
    this.mcpGuidePanel = page.getByTestId('mcp-guide-panel');
    this.copyMcpButton = this.mcpGuidePanel.locator('button.ai-copy-btn');
  }

  async open(): Promise<this> {
    await this.launcherButton.click();
    return this;
  }

  async close(): Promise<this> {
    await this.closeButton.click();
    return this;
  }

  async sendMessage(text: string): Promise<this> {
    await this.chatInput.fill(text);
    await this.sendButton.click();
    return this;
  }

  async clickQuickPrompt(promptText: string): Promise<this> {
    await this.panel.getByRole('button', { name: promptText }).click();
    return this;
  }

  async switchToMcpTab(): Promise<this> {
    await this.mcpTab.click();
    return this;
  }
}
