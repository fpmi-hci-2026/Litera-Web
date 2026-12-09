import React, { useState } from 'react';
import { Book, PageRoute } from '../types/litera';
import {
  BookCoverCard,
  BookshelfVisual,
  HeroOpenBook,
  TornPaperDivider,
} from './BookArtwork';

interface HomeViewProps {
  books: Book[];
  onSearch: (query: string) => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  onNavigate: (page: PageRoute) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  books,
  onSearch,
  onSelectBook,
  onAddToCart,
  onNavigate,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [carouselPage, setCarouselPage] = useState(0);

  const featuredPool = books.filter((b) => b.featured !== false);
  const perPage = 4;
  const totalDots = 3;

  const getPageBooks = (): Book[] => {
    if (featuredPool.length === 0) return [];
    const result: Book[] = [];
    const offset = carouselPage * perPage;
    for (let i = 0; i < Math.min(perPage, featuredPool.length); i += 1) {
      result.push(featuredPool[(offset + i) % featuredPool.length]);
    }
    return result;
  };

  const visibleBooks = getPageBooks();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  return (
    <div className="home-view">
      {/* 1. Dark Obsidian Hero */}
      <section className="hero-section">
        <div className="hero-sparkles" aria-hidden="true" />
        <div className="hero-inner">
          <h1 className="hero-title">Мир книг ждёт вас!</h1>
          <p className="hero-subtitle">
            Добро пожаловать в мир книголюбов! Присоединяйтесь к нашему сообществу и
            пополняйте библиотеку историй, где каждая книга может вдохновить нового читателя.
          </p>

          <form className="hero-search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="hero-search-input"
              placeholder="Найти книгу"
              aria-label="Найти книгу"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="hero-search-btn">
              Поиск
            </button>
          </form>

          <HeroOpenBook />
        </div>
        <TornPaperDivider />
      </section>

      {/* 2. White "Наш выбор" Featured Grid */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-heading-dark">Наш выбор</h2>

          <div className="featured-grid">
            {visibleBooks.map((book) => (
              <article key={book.id} className="featured-card">
                <div className="featured-cover-wrap">
                  <button
                    type="button"
                    className="cover-click-area"
                    onClick={() => onSelectBook(book)}
                    aria-label={`Открыть книгу ${book.title}`}
                  >
                    <BookCoverCard book={book} size="md" />
                  </button>
                  <button
                    type="button"
                    className="featured-cart-btn"
                    onClick={() => onAddToCart(book)}
                    aria-label={`Добавить «${book.title}» в корзину`}
                    title="Добавить в корзину"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  className="featured-meta-btn"
                  onClick={() => onSelectBook(book)}
                >
                  <h3 className="featured-book-title">{book.title}</h3>
                  <p className="featured-book-author">{book.author}</p>
                </button>
              </article>
            ))}
          </div>

          <div className="carousel-dots" role="tablist" aria-label="Страницы подборки Наш выбор">
            {Array.from({ length: totalDots }).map((_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={carouselPage === index}
                aria-label={`Подборка ${index + 1}`}
                className={`carousel-dot${carouselPage === index ? ' carousel-dot-active' : ''}`}
                onClick={() => setCarouselPage(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Black Promo Section */}
      <section className="promo-section">
        <div className="container promo-grid">
          <div className="promo-left">
            <BookshelfVisual />
          </div>

          <div className="promo-right">
            <h2 className="promo-heading">
              Любимые <span className="gold-text">книги</span>
              <br />
              <span className="gold-text">ждут вас!</span>
            </h2>
            <p className="promo-description">
              Покупайте любимые книги онлайн! Пользуйтесь специальными предложениями
              и скидками на избранные издания. Откройте нашу коллекцию и найдите
              выгодные предложения, которые делают чтение доступнее. Заказывайте сейчас
              и экономьте с каждой покупкой!
            </p>

            <div className="promo-stats">
              <div className="stat-item">
                <span className="stat-number">800+</span>
                <span className="stat-label">Книг в каталоге</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">1 ТЫС.+</span>
                <span className="stat-label">Читателей</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">50+</span>
                <span className="stat-label">Филиалов</span>
              </div>
            </div>

            <button
              type="button"
              className="promo-more-btn"
              onClick={() => onNavigate('about')}
            >
              Подробнее
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
