import React, { useState } from 'react';
import { PageRoute, UserProfile } from '../types/litera';
import { LiteraLogo } from './BookArtwork';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  user: UserProfile;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Главная' },
  { id: 'about', label: 'О нас' },
  { id: 'catalog', label: 'Каталог' },
  { id: 'delivery', label: 'Доставка' },
  { id: 'sellers', label: 'Продавцы' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  user,
  onOpenAuth,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="logo-button"
          onClick={() => onNavigate('home')}
          aria-label="Litera — На главную"
        >
          <LiteraLogo />
        </button>

        <nav className="main-nav" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'catalog' && currentPage === 'book');
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link${isActive ? ' nav-link-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.label}
              </button>
            );
          })}
          {user.role === 'ADMIN' && (
            <button
              type="button"
              className={`nav-link${currentPage === 'admin' ? ' nav-link-active' : ''}`}
              onClick={() => onNavigate('admin')}
            >
              Управление
            </button>
          )}
        </nav>

        <div className="header-actions">
          <div className="notif-wrapper">
            <button
              type="button"
              className="icon-btn"
              aria-label="Уведомления"
              onClick={() => setNotifOpen((prev) => !prev)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="notif-dot" />
            </button>
            {notifOpen && (
              <div className="notif-popover" role="dialog" aria-label="Список уведомлений">
                <div className="notif-popover-title">Уведомления Litera</div>
                <div className="notif-item">
                  <strong>Скидки до 15%</strong> на серию «Наш выбор»
                </div>
                <div className="notif-item">
                  <strong>Самовывоз сегодня</strong> доступен в ТЦ Галерея и Dana Mall
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn cart-header-btn"
            aria-label="Открыть корзину"
            onClick={() => onNavigate('cart')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="cart-badge" data-testid="header-cart-badge">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="user-profile-btn"
            onClick={onOpenAuth}
            aria-label="Профиль пользователя"
          >
            <span className="user-avatar" aria-hidden="true">
              {user.full_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="user-email">{user.email}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
