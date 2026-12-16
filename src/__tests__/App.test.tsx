import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { ApiHttpError, formatPriceBr, literaApi, saveStoredUser } from '../api/literaApi';

describe('Litera-Web Application', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
    vi.restoreAllMocks();
    // Simulate offline backend so tests run deterministically with fallback seed data
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));
  });

  it('renders Figma Home view with hero, Наш выбор, promo stats, and footer', async () => {
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });
    expect(screen.getByRole('heading', { name: 'Мир книг ждёт вас!' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Главная' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Каталог' })).toBeInTheDocument();
    expect(screen.getByText('Наш выбор')).toBeInTheDocument();
    expect(screen.getByText('800+')).toBeInTheDocument();
    expect(screen.getByText('1 ТЫС.+')).toBeInTheDocument();
    expect(screen.getByText('50+')).toBeInTheDocument();
    expect(screen.getByText('user@litera.by')).toBeInTheDocument();
    expect(screen.getByText('© 2026 | Litera')).toBeInTheDocument();
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
  });

  it('searches from Hero and filters Catalog results', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByPlaceholderText('Найти книгу');
    await user.type(searchInput, 'Чистый код');
    await user.click(screen.getByRole('button', { name: 'Поиск' }));

    expect(await screen.findByRole('heading', { name: 'Все книги — здесь' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Чистый код: создание, анализ и рефакторинг' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Тунманхандия' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(await screen.findByRole('heading', { name: 'Тунманхандия' })).toBeInTheDocument();
  });

  it('filters Catalog by category checkboxes', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });
    await user.click(within(nav).getByRole('button', { name: 'Каталог' }));
    expect(await screen.findByRole('heading', { name: 'Все книги — здесь' })).toBeInTheDocument();

    const programmingCheckbox = screen.getByLabelText('Программирование');
    await user.click(programmingCheckbox);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Грокаем алгоритмы' })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Книжный вор' })).not.toBeInTheDocument();
    });
  });

  it('opens Book Detail split view and interactive fragment reader modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Открыть книгу Тунманхандия/i }));

    expect(await screen.findByText(/Жанр: роман/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Заказать онлайн' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Читать фрагмент' }));
    expect(await screen.findByRole('dialog', { name: 'Чтение фрагмента' })).toBeInTheDocument();
    expect(screen.getByText(/Страница 1 из/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Закрыть ридер' }));
    expect(screen.queryByRole('dialog', { name: 'Чтение фрагмента' })).not.toBeInTheDocument();
  });

  it('adds item to Cart, updates quantity & courier delivery total, and places order', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Добавить «Тунманхандия» в корзину/i }));

    const badge = await screen.findByTestId('header-cart-badge');
    expect(badge).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: 'Открыть корзину' }));
    expect(await screen.findByRole('heading', { name: 'Ваша корзина' })).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Итого: 25,00 Br');

    await user.click(screen.getByRole('button', { name: /Увеличить количество Тунманхандия/i }));
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Итого: 50,00 Br');

    await user.click(screen.getByLabelText(/Курьерская доставка/i));
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Итого: 55,00 Br');

    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }));
    const confirmation = await screen.findByTestId('order-confirmation');
    expect(confirmation).toHaveTextContent('Заказ успешно оформлен!');
    expect(confirmation).toHaveTextContent(/#LIT-2026-/);
  });

  it('displays About and Branches page', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });
    await user.click(within(nav).getByRole('button', { name: 'О нас' }));
    expect(await screen.findByRole('heading', { name: 'Наши филиалы' })).toBeInTheDocument();
    expect(screen.getByText('Филиал «ТЦ Галерея»')).toBeInTheDocument();
    expect(screen.getByText('Филиал «Коломбо»')).toBeInTheDocument();
  });

  it('formats prices in BYN and fetches from API when backend is online', async () => {
    expect(formatPriceBr(58.9)).toBe('58,90 Br');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          items: [
            {
              id: '44444444-4444-4444-4444-444444444401',
              isbn: '978-5-4461-0923-4',
              title: 'Чистый код: создание, анализ и рефакторинг',
              author: 'Роберт Мартин',
              price: 65.5,
              discount_price: 58.9,
              format: 'HARDCOVER',
              rating: 4.9,
            },
          ],
          total: 1,
          page: 1,
          limit: 20,
          total_pages: 1,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const res = await literaApi.getBooks({ q: 'Чистый код' });
    expect(res.offline).toBe(false);
    expect(res.data.items).toHaveLength(1);
    expect(res.data.items[0].author).toBe('Роберт Мартин');
  });

  it('renders skip-link, mobile bottom navigation, and interactive Litera AI & MCP widget', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('link', { name: 'Перейти к основному содержимому' })).toBeInTheDocument();
    const mobileNav = screen.getByRole('navigation', { name: 'Мобильная навигация' });
    expect(within(mobileNav).getByRole('button', { name: 'Каталог' })).toBeInTheDocument();

    await user.click(screen.getByTestId('ai-launcher-btn'));
    expect(screen.getByTestId('ai-assistant-panel')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Посоветуй книгу по программированию' }));
    expect(await screen.findByText(/По разработке и алгоритмам рекомендую/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Подключение MCP' }));
    expect(screen.getByTestId('mcp-guide-panel')).toBeInTheDocument();
    expect(screen.getByText(/litera-bookstore-mcp-server/i)).toBeInTheDocument();
  });

  it('DEF-001: surfaces ApiHttpError in AuthModal on HTTP 401 and validates password length', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/auth/login')) {
        return new Response(JSON.stringify({ detail: 'Неверный email или пароль' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      throw new Error('Network offline');
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Профиль пользователя' }));

    const passwordInput = screen.getByLabelText('Пароль');
    await user.clear(passwordInput);
    await user.type(passwordInput, '123');
    await user.click(screen.getByRole('button', { name: 'Войти в Litera' }));
    expect(await screen.findByTestId('auth-error')).toHaveTextContent(
      'Пароль должен содержать не менее 6 символов.',
    );

    await user.clear(passwordInput);
    await user.type(passwordInput, 'wrongpass1');
    await user.click(screen.getByRole('button', { name: 'Войти в Litera' }));

    const alert = await screen.findByTestId('auth-error');
    expect(alert).toHaveAttribute('role', 'alert');
    expect(alert).toHaveTextContent('Неверный email или пароль');
    expect(window.localStorage.getItem('litera_access_token_v1')).toBeNull();
  });

  it('DEF-002: validates CartView contact fields and surfaces HTTP 422 from createOrder', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Добавить «Тунманхандия» в корзину/i }));
    await user.click(screen.getByRole('button', { name: 'Открыть корзину' }));

    const nameInput = await screen.findByLabelText('Имя получателя');
    await user.clear(nameInput);
    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }));

    const errBanner = await screen.findByTestId('checkout-error');
    expect(errBanner).toHaveAttribute('role', 'alert');
    expect(errBanner).toHaveTextContent(/имя получателя/i);

    await user.type(nameInput, 'Иван Петров');
    const phoneInput = screen.getByLabelText('Телефон');
    await user.clear(phoneInput);
    await user.type(phoneInput, '123');
    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }));
    expect(await screen.findByTestId('checkout-error')).toHaveTextContent(/номер телефона/i);

    await user.clear(phoneInput);
    await user.type(phoneInput, '+375441112233');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Товар отсутствует на складе' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }));
    expect(await screen.findByTestId('checkout-error')).toHaveTextContent(
      'Товар отсутствует на складе',
    );
    expect(screen.queryByTestId('order-confirmation')).not.toBeInTheDocument();
  });

  it('DEF-003: renders catalog pagination for 14 books and error banner with retry on HTTP 500', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/catalog');
    render(<App />);

    const pagination = await screen.findByTestId('catalog-pagination');
    expect(pagination).toHaveTextContent('Страница 1 из 2');

    await user.click(within(pagination).getByRole('button', { name: '2' }));
    expect(await screen.findByTestId('catalog-pagination')).toHaveTextContent('Страница 2 из 2');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Database unavailable' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    await user.click(within(screen.getByTestId('catalog-pagination')).getByRole('button', { name: '1' }));

    const errorBanner = await screen.findByTestId('catalog-error');
    expect(errorBanner).toHaveAttribute('role', 'alert');
    expect(errorBanner).toHaveTextContent(/Database unavailable/i);

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));
    await user.click(within(errorBanner).getByRole('button', { name: 'Повторить' }));
    expect(await screen.findByTestId('catalog-pagination')).toBeInTheDocument();
  });

  it('DEF-004: supports URL routing and RBAC-protected AdminBooksView', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/admin');
    const { unmount } = render(<App />);

    expect(await screen.findByTestId('admin-login-prompt')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Управление' })).not.toBeInTheDocument();
    unmount();

    saveStoredUser(
      {
        id: 'cust-1',
        email: 'customer@litera.by',
        full_name: 'Покупатель',
        role: 'CUSTOMER',
        bonus_balance: 0,
      },
      'cust-jwt',
    );
    const second = render(<App />);
    expect(await screen.findByTestId('access-denied')).toHaveTextContent('Доступ запрещён (403)');
    expect(screen.queryByRole('button', { name: 'Управление' })).not.toBeInTheDocument();
    second.unmount();

    saveStoredUser(
      {
        id: 'admin-1',
        email: 'admin@litera.by',
        full_name: 'Администратор',
        role: 'ADMIN',
        bonus_balance: 0,
      },
      'admin-jwt-token',
    );
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/books') && init?.method === 'POST') {
        return new Response(
          JSON.stringify({
            id: 'new-book-1',
            isbn: '978-5-00000-111-1',
            title: 'Новая книга',
            author: 'Тестовый Автор',
            price: 42,
            format: 'HARDCOVER',
            rating: 5,
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
      }
      throw new Error('Network offline');
    });

    render(<App />);
    expect(await screen.findByTestId('admin-books-view')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Управление' })).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Название книги'), 'Новая книга');
    await user.type(screen.getByPlaceholderText('Имя автора'), 'Тестовый Автор');
    await user.type(screen.getByPlaceholderText('978-5-00000-000-0'), '978-5-00000-111-1');
    await user.type(screen.getByPlaceholderText('35.00'), '42');
    await user.click(screen.getByRole('button', { name: 'Создать книгу' }));

    expect(await screen.findByTestId('admin-success')).toHaveTextContent('Книга «Новая книга» добавлена.');
    const postCall = fetchSpy.mock.calls.find(
      ([u, opts]) => String(u).endsWith('/books') && opts?.method === 'POST',
    );
    expect(postCall).toBeDefined();
    expect((postCall?.[1]?.headers as Record<string, string>)?.Authorization).toBe(
      'Bearer admin-jwt-token',
    );
  });

  it('ApiHttpError preserves status and detail', () => {
    const err = new ApiHttpError(409, 'Email already exists');
    expect(err.status).toBe(409);
    expect(err.detail).toBe('Email already exists');
  });
});
