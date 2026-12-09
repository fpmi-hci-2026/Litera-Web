import React, { useEffect, useState } from 'react';
import { formatPriceBr, getEffectivePrice, literaApi } from '../api/literaApi';
import { BookAvailability, BookDetail } from '../types/litera';
import { BookSpreadPreview } from './BookArtwork';

interface BookDetailViewProps {
  book: BookDetail;
  onBack: () => void;
  onAddToCart: (book: BookDetail) => void;
  onOpenReader: (book: BookDetail) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  book,
  onBack,
  onAddToCart,
  onOpenReader,
}) => {
  const [availability, setAvailability] = useState<BookAvailability | null>(null);
  const [showNative, setShowNative] = useState(false);

  useEffect(() => {
    let active = true;
    literaApi.getBookInventory(book.id).then((res) => {
      if (active) setAvailability(res);
    });
    return () => {
      active = false;
    };
  }, [book.id]);

  const effectivePrice = getEffectivePrice(book);
  const branches = availability?.branches ?? book.available_branches ?? [];
  const hasNative = Boolean(book.native_description || book.original_language);

  return (
    <section className="book-detail-split">
      {/* Left Black Panel */}
      <div className="book-detail-left">
        <button type="button" className="back-link-dark" onClick={onBack}>
          ← Назад в каталог
        </button>

        <div className="book-detail-hero-text">
          <h1 className="book-detail-title">
            {showNative && book.native_title ? book.native_title : book.title}
          </h1>
          <p className="book-detail-author">{book.author}</p>
        </div>

        <BookSpreadPreview book={book} />

        <div className="book-detail-left-actions">
          <button
            type="button"
            className="gold-filled-btn"
            onClick={() => onOpenReader(book)}
          >
            Читать фрагмент
          </button>
          <div className="book-specs-pills">
            <span>ISBN: {book.isbn}</span>
            {book.pages && <span>{book.pages} стр.</span>}
            {book.publication_year && <span>{book.publication_year} г.</span>}
            <span>★ {book.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Right White Panel */}
      <div className="book-detail-right">
        <div className="book-genre-row">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4A017" strokeWidth="2" aria-hidden="true">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>Жанр: {book.genre_label || 'роман'}</span>
        </div>

        <p className="book-detail-description">
          {showNative && book.native_description
            ? book.native_description
            : book.description}
        </p>

        <div className="book-price-block">
          <div className="book-price-line">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4A017" strokeWidth="2" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            <span className="book-detail-price">{formatPriceBr(effectivePrice)}</span>
            {book.discount_price != null && book.discount_price < book.price && (
              <span className="book-detail-old-price">{formatPriceBr(book.price)}</span>
            )}
          </div>
          <p className="book-promo-caption">
            *Специальное онлайн-предложение Litera
          </p>
        </div>

        <div className="book-detail-cta-row">
          <button
            type="button"
            className="order-online-btn"
            onClick={() => onAddToCart(book)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span>Заказать онлайн</span>
          </button>
        </div>

        <div className="book-about-divider" />

        <div className="book-about-header">
          <h2 className="book-about-title">О книге</h2>
          {hasNative && (
            <button
              type="button"
              className="lang-toggle-btn"
              onClick={() => setShowNative((prev) => !prev)}
            >
              {showNative
                ? 'На русском'
                : `На ${(book.original_language || 'сингальский').toLowerCase()}`}
            </button>
          )}
        </div>

        <p className="book-about-body">
          {book.author_bio || book.description}
        </p>

        {branches.length > 0 && (
          <div className="book-branches-stock">
            <h3 className="book-branches-title">Наличие в филиалах:</h3>
            <ul className="book-branches-list">
              {branches.map((b) => (
                <li key={b.branch_id}>
                  <span>{b.branch_name}</span>
                  <strong>{b.available_quantity} шт.</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};
