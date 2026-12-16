import {
  DEFAULT_GUEST_USER,
  SEED_BOOKS,
  SEED_BRANCHES,
  SEED_CATEGORIES,
} from '../data/seedData';
import {
  AuthResponse,
  Book,
  BookAvailability,
  BookCreateRequest,
  BookDetail,
  BookListResponse,
  BookPreviewResponse,
  BookUpdateRequest,
  Branch,
  CartItemResponse,
  CartResponse,
  Category,
  FilterCategoryKey,
  Order,
  OrderCreateRequest,
  UserProfile,
} from '../types/litera';

export class ApiHttpError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail || `HTTP ${status}`);
    this.name = 'ApiHttpError';
    this.status = status;
    this.detail = detail || `HTTP ${status}`;
  }
}

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const CART_STORAGE_KEY = 'litera_cart_items_v1';
const SESSION_STORAGE_KEY = 'litera_session_id_v1';
const TOKEN_STORAGE_KEY = 'litera_access_token_v1';
const USER_STORAGE_KEY = 'litera_user_profile_v1';
const ORDERS_STORAGE_KEY = 'litera_orders_v1';

export function formatPriceBr(price: number): string {
  return `${price.toFixed(2).replace('.', ',')} Br`;
}

export function getEffectivePrice(book: Book): number {
  return book.discount_price != null ? book.discount_price : book.price;
}

function getSessionId(): string {
  if (typeof window === 'undefined') return 'web-guest-session';
  let id = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!id) {
    id = `web-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, id);
  }
  return id;
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): UserProfile {
  if (typeof window === 'undefined') return DEFAULT_GUEST_USER;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return DEFAULT_GUEST_USER;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return DEFAULT_GUEST_USER;
  }
}

export function saveStoredUser(user: UserProfile | null, token?: string | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(USER_STORAGE_KEY);
  }
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else if (token === null) {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 2500,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'session-id': getSessionId(),
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (typeof body?.detail === 'string') {
          detail = body.detail;
        } else if (Array.isArray(body?.detail) && body.detail.length > 0) {
          detail = body.detail
            .map((item: { msg?: string }) => item.msg || JSON.stringify(item))
            .join('; ');
        } else if (typeof body?.message === 'string') {
          detail = body.message;
        }
      } catch {
        // Non-JSON error response
      }
      throw new ApiHttpError(response.status, detail);
    }
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

function enrichBookFromSeed<T extends Book>(book: T): T {
  const seed = SEED_BOOKS.find(
    (item) =>
      item.id === book.id ||
      item.isbn === book.isbn ||
      item.title.toLowerCase() === book.title.toLowerCase(),
  );
  if (!seed) {
    return {
      ...book,
      special_offer: book.special_offer ?? book.discount_price != null,
      availability_label: book.availability_label ?? 'В наличии во всех филиалах',
      cover_theme: book.cover_theme ?? {
        bg: '#1F2937',
        accent: '#D4A017',
        text: '#F9FAFB',
        motif: 'classic',
      },
    };
  }
  return {
    ...seed,
    ...book,
    cover_theme: book.cover_theme ?? seed.cover_theme,
    genre_label: book.genre_label ?? seed.genre_label,
    filter_tag: book.filter_tag ?? seed.filter_tag,
    availability_label: book.availability_label ?? seed.availability_label,
    special_offer:
      book.special_offer ?? (book.discount_price != null || seed.special_offer),
    featured: book.featured ?? seed.featured,
  };
}

function readLocalCart(): CartItemResponse[] {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItemResponse[];
  } catch {
    return [];
  }
}

function writeLocalCart(items: CartItemResponse[]): CartResponse {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }
  return computeCartSummary(items);
}

export function computeCartSummary(items: CartItemResponse[]): CartResponse {
  let subtotal = 0;
  let total_price = 0;
  let items_count = 0;

  const normalized = items.map((item) => {
    const unitEffective = getEffectivePrice(item.book);
    const lineOriginal = item.book.price * item.quantity;
    const lineEffective = Number((unitEffective * item.quantity).toFixed(2));
    subtotal += lineOriginal;
    total_price += lineEffective;
    items_count += item.quantity;
    return {
      ...item,
      item_total: lineEffective,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  total_price = Number(total_price.toFixed(2));
  const discount_total = Number(Math.max(0, subtotal - total_price).toFixed(2));

  return {
    items: normalized,
    items_count,
    subtotal,
    discount_total,
    total_price,
  };
}

export interface ListBooksParams {
  q?: string;
  categories?: FilterCategoryKey[];
  inStockOnly?: boolean;
  sort?: 'popularity' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
  page?: number;
  limit?: number;
}

function matchesCategoryFilters(book: BookDetail, categories?: FilterCategoryKey[]): boolean {
  if (!categories || categories.length === 0 || categories.includes('all')) {
    return true;
  }
  return book.filter_tag ? categories.includes(book.filter_tag) : false;
}

export const literaApi = {
  async getBooks(params: ListBooksParams = {}): Promise<{ data: BookListResponse; offline: boolean }> {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.sort) query.set('sort', params.sort);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.inStockOnly) query.set('in_stock', 'true');

    try {
      const qs = query.toString();
      const response = await requestJson<BookListResponse & { pages?: number }>(
        `/books${qs ? `?${qs}` : ''}`,
      );
      let items = response.items.map(enrichBookFromSeed);
      const hasCatFilter =
        params.categories && params.categories.length > 0 && !params.categories.includes('all');
      if (hasCatFilter) {
        items = items.filter((b) => matchesCategoryFilters(b as BookDetail, params.categories));
      }
      const limit = response.limit || params.limit || 20;
      const total = hasCatFilter ? items.length : (response.total ?? items.length);
      const total_pages =
        response.total_pages ?? response.pages ?? Math.max(1, Math.ceil(total / limit));
      return {
        data: {
          items,
          total,
          page: response.page || params.page || 1,
          limit,
          total_pages,
        },
        offline: false,
      };
    } catch (err) {
      if (err instanceof ApiHttpError) {
        throw err;
      }
      const q = (params.q || '').trim().toLowerCase();
      let filtered = SEED_BOOKS.filter((book) => {
        const matchesQuery =
          !q ||
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.isbn.toLowerCase().includes(q) ||
          (book.genre_label || '').toLowerCase().includes(q);
        const matchesCat = matchesCategoryFilters(book, params.categories);
        const matchesStock = params.inStockOnly ? (book.total_stock ?? 1) > 0 : true;
        return matchesQuery && matchesCat && matchesStock;
      });

      if (params.sort === 'price_asc') {
        filtered = [...filtered].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      } else if (params.sort === 'price_desc') {
        filtered = [...filtered].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      } else if (params.sort === 'rating') {
        filtered = [...filtered].sort((a, b) => b.rating - a.rating);
      }

      const page = params.page || 1;
      const limit = params.limit || 20;
      const total_pages = Math.max(1, Math.ceil(filtered.length / limit));
      const safePage = Math.min(Math.max(1, page), total_pages);
      const start = (safePage - 1) * limit;
      return {
        data: {
          items: filtered.slice(start, start + limit),
          total: filtered.length,
          page: safePage,
          limit,
          total_pages,
        },
        offline: true,
      };
    }
  },

  async createBook(payload: BookCreateRequest): Promise<BookDetail> {
    const book = await requestJson<BookDetail>('/books', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return enrichBookFromSeed(book);
  },

  async updateBook(id: string, payload: BookUpdateRequest): Promise<BookDetail> {
    const book = await requestJson<BookDetail>(`/books/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return enrichBookFromSeed(book);
  },

  async deleteBook(id: string): Promise<void> {
    await requestJson<void>(`/books/${id}`, {
      method: 'DELETE',
    });
  },

  async getBookById(id: string): Promise<BookDetail> {
    try {
      const book = await requestJson<BookDetail>(`/books/${id}`);
      return enrichBookFromSeed(book);
    } catch {
      const found = SEED_BOOKS.find((b) => b.id === id) || SEED_BOOKS[0];
      return found;
    }
  },

  async getBookPreview(id: string): Promise<BookPreviewResponse> {
    try {
      return await requestJson<BookPreviewResponse>(`/books/${id}/preview`);
    } catch {
      const book = SEED_BOOKS.find((b) => b.id === id) || SEED_BOOKS[0];
      return {
        book_id: book.id,
        title: book.title,
        author: book.author,
        preview_pages_count: book.preview_pages?.length || 1,
        stream_url: `https://reader.litera.by/stream/preview/${book.id}.epub`,
        pages: book.preview_pages || [
          `${book.title} — ${book.author}.\n\n${book.description || 'Ознакомительный фрагмент издания.'}`,
        ],
        call_to_action: {
          price: getEffectivePrice(book),
          currency: 'BYN',
        },
      };
    }
  },

  async getBookInventory(bookId: string): Promise<BookAvailability> {
    try {
      return await requestJson<BookAvailability>(`/inventory/${bookId}`);
    } catch {
      const book = SEED_BOOKS.find((b) => b.id === bookId) || SEED_BOOKS[0];
      return {
        book_id: book.id,
        total_available: book.total_stock ?? 10,
        branches: book.available_branches || [
          {
            branch_id: SEED_BRANCHES[0].id,
            branch_name: SEED_BRANCHES[0].name,
            available_quantity: 10,
            can_pickup_today: true,
          },
        ],
      };
    }
  },

  async getCategories(): Promise<Category[]> {
    try {
      return await requestJson<Category[]>('/categories');
    } catch {
      return SEED_CATEGORIES;
    }
  },

  async getBranches(): Promise<Branch[]> {
    try {
      return await requestJson<Branch[]>('/branches');
    } catch {
      return SEED_BRANCHES;
    }
  },

  async getCart(): Promise<CartResponse> {
    try {
      const cart = await requestJson<CartResponse>('/cart');
      return {
        ...cart,
        items: cart.items.map((item) => ({
          ...item,
          book: enrichBookFromSeed(item.book),
        })),
      };
    } catch {
      return computeCartSummary(readLocalCart());
    }
  },

  async addToCart(book: Book, quantity = 1): Promise<CartResponse> {
    try {
      const cart = await requestJson<CartResponse>('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ book_id: book.id, quantity }),
      });
      return {
        ...cart,
        items: cart.items.map((item) => ({
          ...item,
          book: enrichBookFromSeed(item.book),
        })),
      };
    } catch {
      const items = readLocalCart();
      const existing = items.find((i) => i.book.id === book.id);
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + quantity);
      } else {
        items.push({
          id: `cart-${book.id}`,
          book,
          quantity,
          item_total: Number((getEffectivePrice(book) * quantity).toFixed(2)),
        });
      }
      return writeLocalCart(items);
    }
  },

  async updateCartItem(itemId: string, quantity: number): Promise<CartResponse> {
    const safeQty = Math.max(1, Math.min(99, quantity));
    try {
      const cart = await requestJson<CartResponse>(`/cart/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: safeQty }),
      });
      return {
        ...cart,
        items: cart.items.map((item) => ({
          ...item,
          book: enrichBookFromSeed(item.book),
        })),
      };
    } catch {
      const items = readLocalCart().map((item) =>
        item.id === itemId ? { ...item, quantity: safeQty } : item,
      );
      return writeLocalCart(items);
    }
  },

  async removeCartItem(itemId: string): Promise<CartResponse> {
    try {
      const cart = await requestJson<CartResponse>(`/cart/items/${itemId}`, {
        method: 'DELETE',
      });
      return {
        ...cart,
        items: cart.items.map((item) => ({
          ...item,
          book: enrichBookFromSeed(item.book),
        })),
      };
    } catch {
      const items = readLocalCart().filter((item) => item.id !== itemId);
      return writeLocalCart(items);
    }
  },

  async clearCartLocal(): Promise<CartResponse> {
    return writeLocalCart([]);
  },

  async createOrder(
    payload: OrderCreateRequest,
    cartItems: CartItemResponse[],
  ): Promise<Order> {
    try {
      const order = await requestJson<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await this.clearCartLocal();
      return order;
    } catch (err) {
      if (err instanceof ApiHttpError) {
        throw err;
      }
      const itemsTotal = cartItems.reduce((sum, item) => sum + item.item_total, 0);
      const deliveryCost = payload.delivery_type === 'COURIER' ? 5.0 : 0.0;
      const totalPrice = Number((itemsTotal + deliveryCost).toFixed(2));
      const orderNum = `LIT-2026-${Math.floor(10000 + Math.random() * 89999)}`;

      const offlineOrder: Order = {
        id: `order-${Date.now()}`,
        order_number: orderNum,
        status: payload.payment_method === 'CARD_ONLINE' ? 'PAID' : 'PENDING_PAYMENT',
        payment_status: payload.payment_method === 'CARD_ONLINE' ? 'CAPTURED' : 'PENDING',
        payment_method: payload.payment_method,
        delivery_type: payload.delivery_type,
        branch_id: payload.branch_id ?? null,
        delivery_address: payload.delivery_address ?? null,
        contact_phone: payload.contact_phone,
        contact_name: payload.contact_name,
        items_total: Number(itemsTotal.toFixed(2)),
        delivery_cost: deliveryCost,
        total_price: totalPrice,
        items: cartItems.map((ci) => ({
          id: `oi-${ci.id}`,
          book_id: ci.book.id,
          book_title: ci.book.title,
          quantity: ci.quantity,
          unit_price: getEffectivePrice(ci.book),
          total_price: ci.item_total,
        })),
        created_at: new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        const prevRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const prev = prevRaw ? (JSON.parse(prevRaw) as Order[]) : [];
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([offlineOrder, ...prev]));
      }
      await this.clearCartLocal();
      return offlineOrder;
    }
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const auth = await requestJson<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      saveStoredUser(auth.user, auth.tokens.access_token);
      return auth;
    } catch (err) {
      if (err instanceof ApiHttpError) {
        throw err;
      }
      const demoUser: UserProfile = {
        ...DEFAULT_GUEST_USER,
        email: email.trim() || 'user@litera.by',
        full_name:
          email.includes('zaidal') || email.includes('kirill')
            ? 'Кирилл Зайдаль'
            : 'Покупатель Litera',
      };
      const auth: AuthResponse = {
        user: demoUser,
        tokens: {
          access_token: 'offline-demo-jwt',
          refresh_token: 'offline-demo-refresh',
          token_type: 'Bearer',
          expires_in: 900,
        },
      };
      saveStoredUser(demoUser, auth.tokens.access_token);
      return auth;
    }
  },

  async register(email: string, password: string, fullName: string, phone?: string): Promise<AuthResponse> {
    try {
      const auth = await requestJson<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, full_name: fullName, phone }),
      });
      saveStoredUser(auth.user, auth.tokens.access_token);
      return auth;
    } catch (err) {
      if (err instanceof ApiHttpError) {
        throw err;
      }
      const demoUser: UserProfile = {
        id: `user-${Date.now()}`,
        email: email.trim() || 'user@litera.by',
        full_name: fullName.trim() || 'Новый читатель',
        phone: phone || '+375449876543',
        role: 'CUSTOMER',
        bonus_balance: 100,
      };
      const auth: AuthResponse = {
        user: demoUser,
        tokens: {
          access_token: 'offline-demo-jwt',
          refresh_token: 'offline-demo-refresh',
          token_type: 'Bearer',
          expires_in: 900,
        },
      };
      saveStoredUser(demoUser, auth.tokens.access_token);
      return auth;
    }
  },

  logout(): UserProfile {
    saveStoredUser(null, null);
    return DEFAULT_GUEST_USER;
  },
};
