import { useCallback, useEffect, useState } from 'react';
import { ApiHttpError, getStoredUser, literaApi } from './api/literaApi';
import { AboutBranchesView } from './components/AboutBranchesView';
import { AdminBooksView } from './components/AdminBooksView';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { AuthModal } from './components/AuthModal';
import { BookDetailView } from './components/BookDetailView';
import { CartView } from './components/CartView';
import { CatalogView } from './components/CatalogView';
import { DeliveryView, SellersView } from './components/DeliverySellersViews';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ReaderModal } from './components/ReaderModal';
import { SEED_BOOKS, SEED_BRANCHES } from './data/seedData';
import {
  Book,
  BookDetail,
  Branch,
  CartResponse,
  FilterCategoryKey,
  Order,
  PageRoute,
  UserProfile,
} from './types/litera';

const BASE_PREFIX = '/Litera-Web';
const CATALOG_PAGE_LIMIT = 8;

function getRouteBase(): string {
  if (typeof window === 'undefined') return '';
  return window.location.pathname.startsWith(BASE_PREFIX) ? BASE_PREFIX : '';
}

function parsePageFromPathname(pathname: string): PageRoute {
  const stripped = pathname.startsWith(BASE_PREFIX)
    ? pathname.slice(BASE_PREFIX.length) || '/'
    : pathname;
  const normalized = stripped.replace(/\/+$/, '') || '/';
  switch (normalized) {
    case '/catalog':
      return 'catalog';
    case '/cart':
      return 'cart';
    case '/about':
      return 'about';
    case '/delivery':
      return 'delivery';
    case '/sellers':
      return 'sellers';
    case '/admin':
      return 'admin';
    default:
      return 'home';
  }
}

function pageToPath(page: PageRoute): string {
  const base = getRouteBase();
  switch (page) {
    case 'catalog':
    case 'book':
      return `${base}/catalog`;
    case 'cart':
      return `${base}/cart`;
    case 'about':
      return `${base}/about`;
    case 'delivery':
      return `${base}/delivery`;
    case 'sellers':
      return `${base}/sellers`;
    case 'admin':
      return `${base}/admin`;
    default:
      return `${base}/`;
  }
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parsePageFromPathname(window.location.pathname) : 'home',
  );
  const [books, setBooks] = useState<Book[]>(SEED_BOOKS);
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(SEED_BOOKS);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotalPages, setCatalogTotalPages] = useState(1);
  const [catalogTotal, setCatalogTotal] = useState(SEED_BOOKS.length);
  const [catalogReloadKey, setCatalogReloadKey] = useState(0);
  const [branches, setBranches] = useState<Branch[]>(SEED_BRANCHES);
  const [selectedBook, setSelectedBook] = useState<BookDetail>(SEED_BOOKS[0]);
  const [readerBook, setReaderBook] = useState<BookDetail | null>(null);
  const [cart, setCart] = useState<CartResponse>({
    items: [],
    items_count: 0,
    subtotal: 0,
    discount_total: 0,
    total_price: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<FilterCategoryKey[]>(['all']);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popularity' | 'price_asc' | 'price_desc' | 'rating'>('popularity');

  const [user, setUser] = useState<UserProfile>(() => getStoredUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setCurrentPage(parsePageFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    literaApi
      .getBooks()
      .then((res) => {
        if (active) setBooks(res.data.items);
      })
      .catch(() => {
        // Keep seed books on home if initial fetch returns server error
      });
    literaApi.getBranches().then((res) => {
      if (active) setBranches(res);
    });
    literaApi.getCart().then((res) => {
      if (active) setCart(res);
    });
    return () => {
      active = false;
    };
  }, [catalogReloadKey]);

  useEffect(() => {
    let active = true;
    setCatalogLoading(true);
    setCatalogError('');
    literaApi
      .getBooks({
        q: searchQuery,
        categories: selectedCategories,
        inStockOnly,
        sort: sortBy,
        page: catalogPage,
        limit: CATALOG_PAGE_LIMIT,
      })
      .then((res) => {
        if (active) {
          setCatalogBooks(res.data.items);
          setCatalogTotalPages(res.data.total_pages);
          setCatalogTotal(res.data.total);
          setCatalogLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setCatalogError(
            err instanceof ApiHttpError
              ? `Ошибка загрузки каталога (${err.status}): ${err.detail}`
              : 'Не удалось загрузить каталог книг.',
          );
          setCatalogLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategories, inStockOnly, sortBy, catalogPage, catalogReloadKey]);

  const navigate = (page: PageRoute) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const nextPath = pageToPath(page);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ page }, '', nextPath);
      }
      if (window.scrollTo) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleHeroSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategories(['all']);
    setCatalogPage(1);
    navigate('catalog');
  };

  const handleSelectBook = async (book: Book) => {
    const detail = await literaApi.getBookById(book.id);
    setSelectedBook(detail);
    navigate('book');
  };

  const handleAddToCart = async (book: Book) => {
    const updated = await literaApi.addToCart(book, 1);
    setCart(updated);
    showToast(`«${book.title}» добавлена в корзину`);
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    const updated = await literaApi.updateCartItem(itemId, quantity);
    setCart(updated);
  };

  const handleRemoveItem = async (itemId: string) => {
    const updated = await literaApi.removeCartItem(itemId);
    setCart(updated);
  };

  const handleOrderCreated = (order: Order) => {
    setCart({
      items: [],
      items_count: 0,
      subtotal: 0,
      discount_total: 0,
      total_price: 0,
    });
    showToast(`Заказ #${order.order_number} оформлен`);
  };

  const handleToggleCategory = (category: FilterCategoryKey) => {
    setCatalogPage(1);
    if (category === 'all') {
      setSelectedCategories(['all']);
      return;
    }
    setSelectedCategories((prev) => {
      const withoutAll = prev.filter((c) => c !== 'all');
      if (withoutAll.includes(category)) {
        const next = withoutAll.filter((c) => c !== category);
        return next.length === 0 ? ['all'] : next;
      }
      return [...withoutAll, category];
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategories(['all']);
    setInStockOnly(false);
    setSortBy('popularity');
    setCatalogPage(1);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Перейти к основному содержимому
      </a>

      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        cartCount={cart.items_count}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main id="main-content" className="app-main" tabIndex={-1}>
        {currentPage === 'home' && (
          <HomeView
            books={books}
            onSearch={handleHeroSearch}
            onSelectBook={handleSelectBook}
            onAddToCart={handleAddToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'catalog' && (
          <CatalogView
            books={catalogBooks}
            loading={catalogLoading}
            error={catalogError}
            page={catalogPage}
            totalPages={catalogTotalPages}
            totalBooks={catalogTotal}
            searchQuery={searchQuery}
            selectedCategories={selectedCategories}
            inStockOnly={inStockOnly}
            sortBy={sortBy}
            cartCount={cart.items_count}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setCatalogPage(1);
            }}
            onToggleCategory={handleToggleCategory}
            onToggleInStock={(val) => {
              setInStockOnly(val);
              setCatalogPage(1);
            }}
            onSortChange={(val) => {
              setSortBy(val);
              setCatalogPage(1);
            }}
            onPageChange={setCatalogPage}
            onRetry={() => setCatalogReloadKey((k) => k + 1)}
            onResetFilters={handleResetFilters}
            onSelectBook={handleSelectBook}
            onAddToCart={handleAddToCart}
            onOpenCart={() => navigate('cart')}
          />
        )}

        {currentPage === 'book' && (
          <BookDetailView
            book={selectedBook}
            onBack={() => navigate('catalog')}
            onAddToCart={handleAddToCart}
            onOpenReader={(b) => setReaderBook(b)}
          />
        )}

        {currentPage === 'cart' && (
          <CartView
            cart={cart}
            branches={branches}
            user={user}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onOrderCreated={handleOrderCreated}
            onGoToCatalog={() => navigate('catalog')}
          />
        )}

        {currentPage === 'about' && (
          <AboutBranchesView branches={branches} onNavigate={navigate} />
        )}

        {currentPage === 'delivery' && (
          <DeliveryView branches={branches} onNavigate={navigate} />
        )}

        {currentPage === 'sellers' && <SellersView onNavigate={navigate} />}

        {currentPage === 'admin' && (
          <AdminBooksView
            user={user}
            books={books}
            onOpenAuth={() => setAuthModalOpen(true)}
            onBooksChanged={() => setCatalogReloadKey((k) => k + 1)}
            onNavigateHome={() => navigate('home')}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <AuthModal
        isOpen={authModalOpen}
        user={user}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(nextUser) => {
          setUser(nextUser);
          showToast(`Аккаунт: ${nextUser.email}`);
        }}
      />

      <ReaderModal
        book={readerBook}
        onClose={() => setReaderBook(null)}
        onAddToCart={handleAddToCart}
      />

      <AiAssistantWidget
        books={books}
        branches={branches}
        cartCount={cart.items_count}
        cartTotal={cart.total_price}
        onSelectBook={handleSelectBook}
        onAddToCart={handleAddToCart}
      />

      <nav className="mobile-bottom-nav" aria-label="Мобильная навигация">
        <button
          type="button"
          className={`mobile-nav-item${currentPage === 'home' ? ' mobile-nav-item-active' : ''}`}
          onClick={() => navigate('home')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">⌂</span>
          <span>Главная</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item${
            currentPage === 'catalog' || currentPage === 'book' ? ' mobile-nav-item-active' : ''
          }`}
          onClick={() => navigate('catalog')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">☰</span>
          <span>Каталог</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item${currentPage === 'cart' ? ' mobile-nav-item-active' : ''}`}
          onClick={() => navigate('cart')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">
            🛒
            {cart.items_count > 0 && <span className="mobile-nav-badge">{cart.items_count}</span>}
          </span>
          <span>Корзина</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item${currentPage === 'about' ? ' mobile-nav-item-active' : ''}`}
          onClick={() => navigate('about')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">ℹ</span>
          <span>О нас</span>
        </button>
      </nav>

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
