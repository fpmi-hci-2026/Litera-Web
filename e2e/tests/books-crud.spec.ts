import { expect, test } from '@playwright/test';
import { ApiHelper } from '../fixtures/apiHelper';
import { AdminBooksPage } from '../pages/AdminBooksPage';

test.describe('Admin Books CRUD', () => {
  test.use({ storageState: 'e2e/.auth/admin.json' });

  test('@regression DEF-004 admin can create a new book in /admin', async ({ page, request }) => {
    const api = new ApiHelper(request);
    const token = await api.loginAsAdmin();
    const unique = `${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`;
    const title = `Playwright Book ${unique}`;
    const isbn = `978-985-${unique}`;

    const adminPage = await new AdminBooksPage(page).openAdmin();
    await expect(adminPage.container).toBeVisible();

    await adminPage.createBook({
      title,
      author: 'Тест Автор',
      isbn,
      price: '45.00',
      format: 'HARDCOVER',
      description: 'Создано автотестом',
    });

    await expect(adminPage.successStatus).toContainText(title);
    await expect(adminPage.rowByBookTitle(title)).toBeVisible();

    // Cleanup created book via API
    const listRes = await request.get(`${process.env.API_URL || 'http://127.0.0.1:8000/api/v1'}/books?q=${encodeURIComponent(isbn)}`);
    const listBody = await listRes.json();
    for (const item of listBody.items ?? []) {
      await api.deleteBookIfExists(token, item.id);
    }
  });

  test('admin can edit an existing book in /admin', async ({ page, request }) => {
    const api = new ApiHelper(request);
    const token = await api.loginAsAdmin();
    const created = await api.createTestBook(token, { title: `Editable Book ${Date.now()}` });

    try {
      const adminPage = await new AdminBooksPage(page).openAdmin();
      await expect(adminPage.rowByBookTitle(created.title)).toBeVisible();

      const updatedTitle = `${created.title} Updated`;
      await adminPage.startEditBook(created.title);
      await adminPage.saveEditedBook({ title: updatedTitle, price: '55.50' });

      await expect(adminPage.successStatus).toContainText(updatedTitle);
      await expect(adminPage.rowByBookTitle(updatedTitle)).toBeVisible();
    } finally {
      await api.deleteBookIfExists(token, created.id);
    }
  });

  test('admin can delete a book in /admin', async ({ page, request }) => {
    const api = new ApiHelper(request);
    const token = await api.loginAsAdmin();
    const created = await api.createTestBook(token, { title: `Deletable Book ${Date.now()}` });

    try {
      const adminPage = await new AdminBooksPage(page).openAdmin();
      await expect(adminPage.rowByBookTitle(created.title)).toBeVisible();

      await adminPage.deleteBook(created.title);
      await expect(adminPage.successStatus).toContainText(`Книга «${created.title}» удалена.`);
      await expect(adminPage.rowByBookTitle(created.title)).toHaveCount(0);
    } finally {
      await api.deleteBookIfExists(token, created.id);
    }
  });

  test('admin sees validation error when creating a book with empty required fields', async ({ page }) => {
    const adminPage = await new AdminBooksPage(page).openAdmin();
    await expect(adminPage.container).toBeVisible();

    await adminPage.createBookButton.click();
    await expect(adminPage.errorAlert).toBeVisible();
    await expect(adminPage.errorAlert).toContainText('Заполните название, автора, ISBN и корректную цену.');
  });
});
