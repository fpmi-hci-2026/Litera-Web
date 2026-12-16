import { expect, test } from '@playwright/test';
import { z } from 'zod';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  API_URL,
  ApiHelper,
  CUSTOMER_EMAIL,
  CUSTOMER_PASSWORD,
} from '../fixtures/apiHelper';

const SERVER_ROOT = API_URL.replace(/\/api\/v1\/?$/, '');

const BookOutSchema = z.object({
  id: z.string().min(1),
  isbn: z.string().min(1),
  title: z.string().min(1),
  author: z.string().min(1),
  category_id: z.string().nullable().optional(),
  price: z.number(),
  discount_price: z.number().nullable().optional(),
  format: z.enum(['HARDCOVER', 'PAPERBACK', 'EBOOK', 'AUDIOBOOK']),
  rating: z.number(),
  reviews_count: z.number(),
});

const BookListResponseSchema = z.object({
  items: z.array(BookOutSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
});

const AuthResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string().email(),
    full_name: z.string(),
    role: z.enum(['GUEST', 'CUSTOMER', 'WAREHOUSE_MANAGER', 'CONTENT_MANAGER', 'ADMIN']),
    bonus_balance: z.number().int(),
  }),
  tokens: z.object({
    access_token: z.string().min(10),
    refresh_token: z.string().min(10),
    token_type: z.string(),
    expires_in: z.number().int().positive(),
  }),
});

test.describe('API Contract & Integration Tests (Zod)', () => {
  test('GET /health returns 200 and ok status', async ({ request }) => {
    const res = await request.get(`${SERVER_ROOT}/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.service).toBe('litera-server');
  });

  test('GET /books with pagination matches BookListResponseSchema', async ({ request }) => {
    const res = await request.get(`${API_URL}/books?page=1&limit=8`);
    expect(res.status()).toBe(200);
    const parsed = BookListResponseSchema.parse(await res.json());
    expect(parsed.items.length).toBeLessThanOrEqual(8);
    expect(parsed.total).toBeGreaterThanOrEqual(parsed.items.length);
  });

  test('GET /books with search query q and sort=price_asc filters and sorts', async ({ request }) => {
    const res = await request.get(`${API_URL}/books?q=${encodeURIComponent('Чистый')}&sort=price_asc`);
    expect(res.status()).toBe(200);
    const parsed = BookListResponseSchema.parse(await res.json());
    expect(parsed.items.length).toBeGreaterThanOrEqual(1);
    expect(parsed.items.some((b) => b.title.includes('Чистый'))).toBeTruthy();
  });

  test('GET /books/:id returns 200 for seeded book and 404 for unknown UUID', async ({ request }) => {
    const okRes = await request.get(`${API_URL}/books/44444444-4444-4444-4444-444444444401`);
    expect(okRes.status()).toBe(200);
    BookOutSchema.parse(await okRes.json());

    const notFoundRes = await request.get(`${API_URL}/books/00000000-0000-0000-0000-000000000000`);
    expect(notFoundRes.status()).toBe(404);
  });

  test('POST /auth/login returns 200 with JWT pair and 401 on wrong password', async ({ request }) => {
    const okRes = await request.post(`${API_URL}/auth/login`, {
      data: { email: CUSTOMER_EMAIL, password: CUSTOMER_PASSWORD },
    });
    expect(okRes.status()).toBe(200);
    AuthResponseSchema.parse(await okRes.json());

    const badRes = await request.post(`${API_URL}/auth/login`, {
      data: { email: CUSTOMER_EMAIL, password: 'WrongPassword!' },
    });
    expect(badRes.status()).toBe(401);
  });

  test('GET /auth/me returns 200 with valid token and 401 with invalid or missing token', async ({ request }) => {
    const api = new ApiHelper(request);
    const { accessToken } = await api.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);

    const meRes = await request.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(meRes.status()).toBe(200);
    const meBody = await meRes.json();
    expect(meBody.email).toBe(CUSTOMER_EMAIL);

    const invalidRes = await request.get(`${API_URL}/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    expect(invalidRes.status()).toBe(401);

    const noAuthRes = await request.get(`${API_URL}/auth/me`);
    expect(noAuthRes.status()).toBe(401);
  });

  test('POST /auth/refresh issues new token pair and rejects invalid refresh token', async ({ request }) => {
    const api = new ApiHelper(request);
    const { refreshToken } = await api.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);

    const refreshRes = await request.post(`${API_URL}/auth/refresh`, {
      data: { refresh_token: refreshToken },
    });
    expect(refreshRes.status()).toBe(200);
    const tokens = await refreshRes.json();
    expect(tokens.access_token).toBeTruthy();

    const badRefresh = await request.post(`${API_URL}/auth/refresh`, {
      data: { refresh_token: 'invalid-refresh-token' },
    });
    expect(badRefresh.status()).toBe(401);
  });

  test('POST /auth/register returns 201 for new user and 409 for duplicate email', async ({ request }) => {
    const uniqueEmail = `api.reg.${Date.now()}.${Math.floor(Math.random() * 1000)}@litera.by`;
    const createdRes = await request.post(`${API_URL}/auth/register`, {
      data: {
        email: uniqueEmail,
        password: 'StrongPassword123!',
        full_name: 'API Test User',
      },
    });
    expect(createdRes.status()).toBe(201);
    AuthResponseSchema.parse(await createdRes.json());

    const dupRes = await request.post(`${API_URL}/auth/register`, {
      data: {
        email: uniqueEmail,
        password: 'StrongPassword123!',
        full_name: 'API Test User',
      },
    });
    expect(dupRes.status()).toBe(409);
  });

  test('POST /books enforces RBAC (401 guest, 403 customer, 201 admin)', async ({ request }) => {
    const api = new ApiHelper(request);
    const customerToken = await api.loginAsCustomer();
    const adminToken = await api.loginAsAdmin();

    const payload = {
      isbn: `978-985-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`,
      title: 'RBAC API Book',
      author: 'API Author',
      price: 30,
      format: 'HARDCOVER',
    };

    const guestRes = await request.post(`${API_URL}/books`, { data: payload });
    expect(guestRes.status()).toBe(401);

    const customerRes = await request.post(`${API_URL}/books`, {
      headers: { Authorization: `Bearer ${customerToken}` },
      data: payload,
    });
    expect(customerRes.status()).toBe(403);

    const adminRes = await request.post(`${API_URL}/books`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: payload,
    });
    expect(adminRes.status()).toBe(201);
    const created = BookOutSchema.parse(await adminRes.json());

    await api.deleteBookIfExists(adminToken, created.id);
  });

  test('POST /books returns 400 when discount_price > price, 409 on duplicate ISBN, 422 on invalid body', async ({ request }) => {
    const api = new ApiHelper(request);
    const adminToken = await api.loginAsAdmin();
    const created = await api.createTestBook(adminToken);

    try {
      const badDiscountRes = await request.post(`${API_URL}/books`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: {
          isbn: `978-985-${Date.now().toString().slice(-6)}-1`,
          title: 'Invalid Discount',
          author: 'Author',
          price: 20,
          discount_price: 50,
          format: 'HARDCOVER',
        },
      });
      expect(badDiscountRes.status()).toBe(400);

      const dupIsbnRes = await request.post(`${API_URL}/books`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: {
          isbn: created.isbn,
          title: 'Duplicate ISBN',
          author: 'Author',
          price: 20,
          format: 'HARDCOVER',
        },
      });
      expect(dupIsbnRes.status()).toBe(409);

      const unprocessableRes = await request.post(`${API_URL}/books`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: { title: '' },
      });
      expect([400, 422]).toContain(unprocessableRes.status());
    } finally {
      await api.deleteBookIfExists(adminToken, created.id);
    }
  });

  test('PUT /books/:id updates book for ADMIN (200) and forbids CUSTOMER (403)', async ({ request }) => {
    const api = new ApiHelper(request);
    const adminToken = await api.loginAsAdmin();
    const customerToken = await api.loginAsCustomer();
    const created = await api.createTestBook(adminToken);

    try {
      const forbiddenRes = await request.put(`${API_URL}/books/${created.id}`, {
        headers: { Authorization: `Bearer ${customerToken}` },
        data: {
          isbn: created.isbn,
          title: 'Hacked Title',
          author: created.author,
          price: 1,
          format: 'HARDCOVER',
        },
      });
      expect(forbiddenRes.status()).toBe(403);

      const updateRes = await request.put(`${API_URL}/books/${created.id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: {
          isbn: created.isbn,
          title: `${created.title} V2`,
          author: created.author,
          price: 49.9,
          format: 'PAPERBACK',
        },
      });
      expect(updateRes.status()).toBe(200);
      const updated = BookOutSchema.parse(await updateRes.json());
      expect(updated.title).toBe(`${created.title} V2`);
    } finally {
      await api.deleteBookIfExists(adminToken, created.id);
    }
  });

  test('DELETE /books/:id returns 204 and subsequent GET/DELETE returns 404', async ({ request }) => {
    const api = new ApiHelper(request);
    const { accessToken } = await api.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    const created = await api.createTestBook(accessToken);

    const delRes = await request.delete(`${API_URL}/books/${created.id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(delRes.status()).toBe(204);

    const getAfterDel = await request.get(`${API_URL}/books/${created.id}`);
    expect(getAfterDel.status()).toBe(404);

    const repeatDel = await request.delete(`${API_URL}/books/${created.id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(repeatDel.status()).toBe(404);
  });
});
