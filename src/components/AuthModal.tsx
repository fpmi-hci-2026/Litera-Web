import React, { useState } from 'react';
import { ApiHttpError, literaApi } from '../api/literaApi';
import { UserProfile } from '../types/litera';

interface AuthModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  user,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(user.email || 'user@litera.by');
  const [password, setPassword] = useState('SecretPassword123!');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+375449876543');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Введите корректный email.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Пароль должен содержать не менее 6 символов.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Введите имя и фамилию (не менее 2 символов).');
      return;
    }

    setSubmitting(true);
    try {
      const auth =
        mode === 'login'
          ? await literaApi.login(trimmedEmail, password)
          : await literaApi.register(trimmedEmail, password, fullName.trim(), phone.trim() || undefined);
      onAuthSuccess(auth.user);
      onClose();
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setErrorMsg(err.detail);
      } else {
        setErrorMsg('Не удалось выполнить авторизацию. Попробуйте позже.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    const guest = literaApi.logout();
    onAuthSuccess(guest);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Litera ID">
      <div className="modal-card modal-card-dark">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Litera ID</h2>
            <p className="modal-subtitle">
              Бонусный баланс: <strong>{user.bonus_balance} баллов</strong>
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab${mode === 'login' ? ' auth-tab-active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
          >
            Вход
          </button>
          <button
            type="button"
            className={`auth-tab${mode === 'register' ? ' auth-tab-active' : ''}`}
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode === 'register' && (
            <>
              <label className="form-field">
                <span>Имя и фамилия</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Кирилл Зайдаль"
                  required
                />
              </label>
              <label className="form-field">
                <span>Телефон</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+375449876543"
                />
              </label>
            </>
          )}

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@litera.by"
              required
            />
          </label>

          <label className="form-field">
            <span>Пароль</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {errorMsg && (
            <p className="checkout-error" role="alert" data-testid="auth-error">
              {errorMsg}
            </p>
          )}

          <div className="auth-actions">
            <button type="submit" className="gold-filled-btn" disabled={submitting}>
              {submitting
                ? 'Выполняется...'
                : mode === 'login'
                  ? 'Войти в Litera'
                  : 'Создать аккаунт'}
            </button>
            <button type="button" className="gold-outline-btn" onClick={handleLogout}>
              Сбросить на гостя
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
