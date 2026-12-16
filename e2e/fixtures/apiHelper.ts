import { APIRequestContext, expect } from '@playwright/test';

export const API_URL = process.env.API_URL || 'http://127.0.0.1:8000/api/v1';
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@litera.by';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
export const CUSTOMER_EMAIL = process.env.CUSTOMER_EMAIL || 'customer@litera.by';
export const CUSTOMER_PASSWORD = process.env.CUSTOMER_PASSWORD || 'SecretPassword123!';

export interface CreatedBookInput {
  isbn?: string;
  title?: string;
  author?: string;
  price?: number;
  discount_price?: number | null;
  format?: 'HARDCOVER' | 'PAPERBACK' | 'EBOOK' | 'AUDIOBOOK';
  description?: string;
  category_id?: string | null;
}

export class ApiHelper {
  constructor(private readonly request: APIRequestContext) {}

  async login(email: string, password: string): Promise<{ accessToken: string; refreshToken: string; user: Record<string, unknown> }> {
    const res = await this.request.post(`${API_URL}/auth/login`, {
      data: { email, password },
    });
    expect(res.ok(), `Login failed for ${email}: ${res.status()}`).toBeTruthy();
    const body = await res.json();
    return {
      accessToken: body.tokens.access_token,
      refreshToken: body.tokens.refresh_token,
      user: body.user,
    };
  }

  async loginAsAdmin(): Promise<string> {
    const { accessToken } = await this.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    return accessToken;
  }

  async loginAsCustomer(): Promise<string> {
    const { accessToken } = await this.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    return accessToken;
  }

  async createTestBook(token: string, overrides: CreatedBookInput = {}): Promise<{ id: string; isbn: string; title: string; author: string; price: number }> {
    const suffix = `${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`;
    const payload = {
      isbn: overrides.isbn ?? `978-985-${suffix}`,
      title: overrides.title ?? `E2E Test Book ${suffix}`,
      author: overrides.author ?? 'QA Automation Author',
      price: overrides.price ?? 42.5,
      discount_price: overrides.discount_price ?? null,
      format: overrides.format ?? 'HARDCOVER',
      description: overrides.description ?? 'Automated test book created via ApiHelper',
      category_id: overrides.category_id ?? null,
    };

    const res = await this.request.post(`${API_URL}/books`, {
      headers: { Authorization: `Bearer ${token}` },
      data: payload,
    });
    expect(res.status(), `Failed to create test book: ${await res.text()}`).toBe(201);
    return res.json();
  }

  async deleteBookIfExists(token: string, bookId: string): Promise<void> {
    await this.request.delete(`${API_URL}/books/${bookId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
