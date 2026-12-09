import React from 'react';
import { PageRoute } from '../types/litera';
import { LiteraLogo } from './BookArtwork';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => (
  <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-brand-row">
        <button
          type="button"
          className="logo-button"
          onClick={() => onNavigate('home')}
          aria-label="Litera"
        >
          <LiteraLogo compact />
        </button>
        <div className="footer-links">
          <button type="button" onClick={() => onNavigate('catalog')}>
            Каталог
          </button>
          <button type="button" onClick={() => onNavigate('about')}>
            Филиалы
          </button>
          <button type="button" onClick={() => onNavigate('delivery')}>
            Доставка
          </button>
          <button type="button" onClick={() => onNavigate('cart')}>
            Корзина
          </button>
        </div>
      </div>

      <div className="footer-divider" />

      <div className="footer-bottom-row">
        <span className="footer-copy">© 2026 | Litera</span>
        <p className="footer-note">
          Посетите наши филиалы в Минске, Галле, Канди и Коломбо. Зарегистрируйтесь на сайте и получите больше преимуществ!
        </p>
        <div className="footer-socials" aria-label="Социальные сети">
          <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
            f
          </a>
          <a href="#linkedin" onClick={(e) => e.preventDefault()} aria-label="LinkedIn">
            in
          </a>
        </div>
      </div>
    </div>
  </footer>
);
