import { expect, test as setup } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const API_URL = process.env.API_URL || 'http://127.0.0.1:8000/api/v1';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@litera.by';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
const CUSTOMER_EMAIL = process.env.CUSTOMER_EMAIL || 'customer@litera.by';
const CUSTOMER_PASSWORD = process.env.CUSTOMER_PASSWORD || 'SecretPassword123!';

const AUTH_DIR = path.resolve(process.cwd(), 'e2e/.auth');

async function saveRoleStorageState(
  page: import('@playwright/test').Page,
  request: import('@playwright/test').APIRequestContext,
  email: string,
  password: string,
  filePath: string,
) {
  const response = await request.post(`${API_URL}/auth/login`, {
    data: { email, password },
  });
  expect(response.ok(), `Login failed for ${email}: ${response.status()}`).toBeTruthy();
  const payload = await response.json();

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ user, token }) => {
      window.localStorage.setItem('litera_user_profile_v1', JSON.stringify(user));
      window.localStorage.setItem('litera_access_token_v1', token);
    },
    { user: payload.user, token: payload.tokens.access_token },
  );

  await page.context().storageState({ path: filePath });
}

setup('authenticate admin and customer storageState', async ({ browser, request }) => {
  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  await saveRoleStorageState(
    adminPage,
    request,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    path.join(AUTH_DIR, 'admin.json'),
  );
  await adminContext.close();

  const customerContext = await browser.newContext();
  const customerPage = await customerContext.newPage();
  await saveRoleStorageState(
    customerPage,
    request,
    CUSTOMER_EMAIL,
    CUSTOMER_PASSWORD,
    path.join(AUTH_DIR, 'customer.json'),
  );
  await customerContext.close();
});
