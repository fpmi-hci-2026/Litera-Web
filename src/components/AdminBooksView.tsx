import React, { useState } from 'react';
import { ApiHttpError, formatPriceBr, getAuthToken, literaApi } from '../api/literaApi';
import { Book, BookFormat, UserProfile } from '../types/litera';

interface AdminBooksViewProps {
  user: UserProfile;
  books: Book[];
  onOpenAuth: () => void;
  onBooksChanged: () => void;
  onNavigateHome: () => void;
}

const BOOK_FORMATS: { value: BookFormat; label: string }[] = [
  { value: 'HARDCOVER', label: 'Твёрдый переплёт' },
  { value: 'PAPERBACK', label: 'Мягкая обложка' },
  { value: 'EBOOK', label: 'Электронная книга' },
  { value: 'AUDIOBOOK', label: 'Аудиокнига' },
];

export const AdminBooksView: React.FC<AdminBooksViewProps> = ({
  user,
  books,
  onOpenAuth,
  onBooksChanged,
  onNavigateHome,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [format, setFormat] = useState<BookFormat>('HARDCOVER');
  const [description, setDescription] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editIsbn, setEditIsbn] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editFormat, setEditFormat] = useState<BookFormat>('HARDCOVER');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isAuthenticated = Boolean(getAuthToken()) && user.role !== 'GUEST';

  if (!isAuthenticated) {
    return (
      <section className="catalog-section">
        <div className="container">
          <div className="catalog-empty" data-testid="admin-login-prompt">
            <h1>Управление каталогом</h1>
            <p>Для доступа к панели управления необходимо войти в аккаунт администратора.</p>
            <button type="button" className="gold-filled-btn" onClick={onOpenAuth}>
              Войти как администратор
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <section className="catalog-section">
        <div className="container">
          <div className="catalog-empty" data-testid="access-denied" role="alert">
            <h1>Доступ запрещён (403)</h1>
            <p>У вашей учётной записи ({user.role}) нет прав для управления книгами.</p>
            <button type="button" className="gold-outline-btn" onClick={onNavigateHome}>
              На главную
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const parsedPrice = Number(price);
    const parsedDiscount = discountPrice.trim() ? Number(discountPrice) : null;
    if (!title.trim() || !author.trim() || !isbn.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Заполните название, автора, ISBN и корректную цену.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await literaApi.createBook({
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.trim(),
        price: parsedPrice,
        discount_price: parsedDiscount,
        format,
        description: description.trim() || undefined,
      });
      setSuccessMsg(`Книга «${created.title}» добавлена.`);
      setTitle('');
      setAuthor('');
      setIsbn('');
      setPrice('');
      setDiscountPrice('');
      setDescription('');
      onBooksChanged();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiHttpError ? err.detail : 'Не удалось создать книгу. Проверьте сервер.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (book: Book) => {
    setEditingId(book.id);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditIsbn(book.isbn);
    setEditPrice(String(book.price));
    setEditFormat(book.format);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleUpdate = async (id: string) => {
    setErrorMsg('');
    setSuccessMsg('');
    const parsedPrice = Number(editPrice);
    if (!editTitle.trim() || !editAuthor.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Укажите корректные название, автора и цену.');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await literaApi.updateBook(id, {
        isbn: editIsbn.trim(),
        title: editTitle.trim(),
        author: editAuthor.trim(),
        price: parsedPrice,
        format: editFormat,
      });
      setEditingId(null);
      setSuccessMsg(`Книга «${updated.title}» обновлена.`);
      onBooksChanged();
    } catch (err) {
      setErrorMsg(err instanceof ApiHttpError ? err.detail : 'Не удалось обновить книгу.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (book: Book) => {
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await literaApi.deleteBook(book.id);
      setSuccessMsg(`Книга «${book.title}» удалена.`);
      onBooksChanged();
    } catch (err) {
      setErrorMsg(err instanceof ApiHttpError ? err.detail : 'Не удалось удалить книгу.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="catalog-section" data-testid="admin-books-view">
      <div className="container">
        <h1 className="catalog-heading">Управление книгами</h1>

        {errorMsg && (
          <p className="checkout-error" role="alert" data-testid="admin-error">
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p className="admin-success" role="status" data-testid="admin-success">
            {successMsg}
          </p>
        )}

        <form className="checkout-box admin-create-form" onSubmit={handleCreate} noValidate>
          <h2>Добавить книгу</h2>
          <div className="checkout-two-cols">
            <label className="checkout-field">
              <span>Название</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Название книги"
                required
              />
            </label>
            <label className="checkout-field">
              <span>Автор</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Имя автора"
                required
              />
            </label>
          </div>

          <div className="checkout-two-cols">
            <label className="checkout-field">
              <span>ISBN</span>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-5-00000-000-0"
                required
              />
            </label>
            <label className="checkout-field">
              <span>Формат</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as BookFormat)}>
                {BOOK_FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="checkout-two-cols">
            <label className="checkout-field">
              <span>Цена (BYN)</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="35.00"
                required
              />
            </label>
            <label className="checkout-field">
              <span>Цена со скидкой (необязательно)</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="29.90"
              />
            </label>
          </div>

          <label className="checkout-field">
            <span>Описание</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание издания"
            />
          </label>

          <button type="submit" className="gold-filled-btn" disabled={submitting}>
            {submitting ? 'Сохранение...' : 'Создать книгу'}
          </button>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-books-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Автор</th>
                <th>ISBN</th>
                <th>Цена</th>
                <th>Формат</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>
                    {editingId === book.id ? (
                      <input
                        type="text"
                        aria-label="Редактировать название"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                    ) : (
                      book.title
                    )}
                  </td>
                  <td>
                    {editingId === book.id ? (
                      <input
                        type="text"
                        aria-label="Редактировать автора"
                        value={editAuthor}
                        onChange={(e) => setEditAuthor(e.target.value)}
                      />
                    ) : (
                      book.author
                    )}
                  </td>
                  <td>{book.isbn}</td>
                  <td>
                    {editingId === book.id ? (
                      <input
                        type="number"
                        step="0.01"
                        aria-label="Редактировать цену"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                      />
                    ) : (
                      formatPriceBr(book.price)
                    )}
                  </td>
                  <td>
                    {editingId === book.id ? (
                      <select
                        aria-label="Редактировать формат"
                        value={editFormat}
                        onChange={(e) => setEditFormat(e.target.value as BookFormat)}
                      >
                        {BOOK_FORMATS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      book.format
                    )}
                  </td>
                  <td className="admin-actions-cell">
                    {editingId === book.id ? (
                      <>
                        <button
                          type="button"
                          className="gold-filled-btn"
                          disabled={submitting}
                          onClick={() => handleUpdate(book.id)}
                        >
                          Сохранить
                        </button>
                        <button
                          type="button"
                          className="gold-outline-btn"
                          onClick={() => setEditingId(null)}
                        >
                          Отмена
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="gold-outline-btn"
                          onClick={() => startEdit(book)}
                        >
                          Изменить
                        </button>
                        <button
                          type="button"
                          className="remove-item-btn"
                          disabled={submitting}
                          onClick={() => handleDelete(book)}
                        >
                          Удалить
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
