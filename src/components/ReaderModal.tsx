import React, { useEffect, useState } from 'react';
import { formatPriceBr, literaApi } from '../api/literaApi';
import { BookDetail, BookPreviewResponse } from '../types/litera';

interface ReaderModalProps {
  book: BookDetail | null;
  onClose: () => void;
  onAddToCart: (book: BookDetail) => void;
}

export const ReaderModal: React.FC<ReaderModalProps> = ({
  book,
  onClose,
  onAddToCart,
}) => {
  const [preview, setPreview] = useState<BookPreviewResponse | null>(null);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (!book) return;
    setPageIndex(0);
    let active = true;
    literaApi.getBookPreview(book.id).then((res) => {
      if (active) setPreview(res);
    });
    return () => {
      active = false;
    };
  }, [book]);

  if (!book) return null;

  const pages =
    preview?.pages && preview.pages.length > 0
      ? preview.pages
      : book.preview_pages && book.preview_pages.length > 0
        ? book.preview_pages
        : [`${book.title} — ${book.author}\n\n${book.description || ''}`];

  const currentText = pages[pageIndex] || pages[0];
  const effectivePrice = book.discount_price ?? book.price;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Чтение фрагмента">
      <div className="modal-card modal-reader">
        <div className="modal-header">
          <div>
            <span className="reader-kicker">Ознакомительный фрагмент</span>
            <h2 className="modal-title-light">{book.title}</h2>
            <p className="reader-author">{book.author}</p>
          </div>
          <button
            type="button"
            className="modal-close modal-close-light"
            onClick={onClose}
            aria-label="Закрыть ридер"
          >
            ×
          </button>
        </div>

        <div className="reader-page-box">
          <div className="reader-page-meta">
            Страница {pageIndex + 1} из {pages.length}
          </div>
          <div className="reader-page-text">{currentText}</div>
        </div>

        <div className="reader-footer">
          <div className="reader-nav">
            <button
              type="button"
              className="gold-outline-btn-dark"
              disabled={pageIndex === 0}
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            >
              ← Предыдущая
            </button>
            <button
              type="button"
              className="gold-outline-btn-dark"
              disabled={pageIndex >= pages.length - 1}
              onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
            >
              Следующая →
            </button>
          </div>

          <button
            type="button"
            className="gold-filled-btn"
            onClick={() => {
              onAddToCart(book);
              onClose();
            }}
          >
            Купить полную версию · {formatPriceBr(effectivePrice)}
          </button>
        </div>
      </div>
    </div>
  );
};
