import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { formatPriceBr, literaApi } from '../api/literaApi';

describe('Litera-Web Application', () => {
  beforeEach(() => {
    window.localStorage.clear();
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
});
