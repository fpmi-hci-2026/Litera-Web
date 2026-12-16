import React from 'react';
import { formatPriceBr, getEffectivePrice } from '../api/literaApi';
import { Book, FilterCategoryKey } from '../types/litera';
import { BookCoverCard } from './BookArtwork';

interface CatalogViewProps {
  books: Book[];
  loading: boolean;
  error: string;
  page: number;
  totalPages: number;
  totalBooks: number;
  searchQuery: string;
  selectedCategories: FilterCategoryKey[];
  inStockOnly: boolean;
  sortBy: 'popularity' | 'price_asc' | 'price_desc' | 'rating';
  cartCount: number;
  onSearchChange: (value: string) => void;
  onToggleCategory: (category: FilterCategoryKey) => void;
  onToggleInStock: (value: boolean) => void;
  onSortChange: (value: 'popularity' | 'price_asc' | 'price_desc' | 'rating') => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetFilters: () => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  onOpenCart: () => void;
}

const FILTER_OPTIONS: { key: FilterCategoryKey; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'novels', label: 'Романы' },
  { key: 'translations', label: 'Переводы' },
  { key: 'children', label: 'Детские книги' },
  { key: 'programming', label: 'Программирование' },
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  books,
  loading,
  error,
  page,
  totalPages,
  totalBooks,
  searchQuery,
  selectedCategories,
  inStockOnly,
  sortBy,
  cartCount,
  onSearchChange,
  onToggleCategory,
  onToggleInStock,
  onSortChange,
  onPageChange,
  onRetry,
  onResetFilters,
  onSelectBook,
  onAddToCart,
  onOpenCart,
}) => {
  const isAllChecked =
    selectedCategories.length === 0 || selectedCategories.includes('all');

  return (
    <section className="catalog-section">
      <div className="container">
        <h1 className="catalog-heading">Все книги — здесь</h1>

        <div className="catalog-filters-row" role="group" aria-label="Фильтры категорий">
          {FILTER_OPTIONS.map((opt) => {
            const checked =
              opt.key === 'all'
                ? isAllChecked
                : selectedCategories.includes(opt.key);
            return (
              <label key={opt.key} className="filter-checkbox-label">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleCategory(opt.key)}
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-search-wrap">
            <input
              type="search"
              className="catalog-search-input"
              placeholder="Поиск по названию, автору или ISBN..."
              aria-label="Поиск в каталоге"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <label className="catalog-stock-toggle">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => onToggleInStock(e.target.checked)}
            />
            <span>Только в наличии</span>
          </label>

          <select
            className="catalog-sort-select"
            aria-label="Сортировка книг"
            value={sortBy}
            onChange={(e) =>
              onSortChange(
                e.target.value as 'popularity' | 'price_asc' | 'price_desc' | 'rating',
              )
            }
          >
            <option value="popularity">По популярности</option>
            <option value="price_asc">Сначала дешевле</option>
            <option value="price_desc">Сначала дороже</option>
            <option value="rating">По рейтингу</option>
          </select>

          <button
            type="button"
            className="reset-filters-btn"
            onClick={onResetFilters}
          >
            Сбросить фильтры
          </button>
        </div>

        {loading ? (
          <div className="catalog-empty" data-testid="catalog-loading">
            Загрузка каталога...
          </div>
        ) : error ? (
          <div className="catalog-empty" role="alert" data-testid="catalog-error">
            <p>{error}</p>
            <button type="button" className="gold-filled-btn" onClick={onRetry}>
              Повторить
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="catalog-empty">
            <p>По вашему запросу книги не найдены.</p>
            <button type="button" className="gold-filled-btn" onClick={onResetFilters}>
              Показать все книги
            </button>
          </div>
        ) : (
          <>
            <div className="catalog-grid">
              {books.map((book) => {
                const effectivePrice = getEffectivePrice(book);
                const hasDiscount =
                  book.discount_price != null && book.discount_price < book.price;

                return (
                  <article key={book.id} className="catalog-card">
                    <button
                      type="button"
                      className="catalog-cover-btn"
                      onClick={() => onSelectBook(book)}
                      aria-label={`Подробнее о книге ${book.title}`}
                    >
                      <BookCoverCard book={book} size="md" />
                    </button>

                    <div className="catalog-card-body">
                      <button
                        type="button"
                        className="catalog-title-btn"
                        onClick={() => onSelectBook(book)}
                      >
                        <h2 className="catalog-book-title">{book.title}</h2>
                      </button>
                      <p className="catalog-book-author">{book.author}</p>

                      <div className="catalog-price-row">
                        <span className="catalog-book-price">
                          {formatPriceBr(effectivePrice)}
                        </span>
                        {hasDiscount && (
                          <span className="catalog-book-old-price">
                            {formatPriceBr(book.price)}
                          </span>
                        )}
                      </div>

                      <p className="catalog-availability">
                        {book.availability_label || 'В наличии во всех филиалах'}
                      </p>

                      <button
                        type="button"
                        className="catalog-add-btn"
                        onClick={() => onAddToCart(book)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                          <circle cx="9" cy="21" r="1" />
                          <circle cx="20" cy="21" r="1" />
                          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                        <span>В корзину</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav
                className="catalog-pagination"
                aria-label="Пагинация каталога"
                data-testid="catalog-pagination"
              >
                <button
                  type="button"
                  className="gold-outline-btn"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                >
                  Назад
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={p === page ? 'gold-filled-btn' : 'gold-outline-btn'}
                    aria-current={p === page ? 'page' : undefined}
                    onClick={() => onPageChange(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="gold-outline-btn"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                >
                  Вперёд
                </button>
                <span className="catalog-pagination-meta">
                  Страница {page} из {totalPages} (всего: {totalBooks})
                </span>
              </nav>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        className="floating-cart-fab"
        onClick={onOpenCart}
        aria-label="Перейти в корзину"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        {cartCount > 0 && <span className="fab-badge">{cartCount}</span>}
      </button>
    </section>
  );
};
