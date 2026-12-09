import React from 'react';
import { Branch, PageRoute } from '../types/litera';

export const DeliveryView: React.FC<{
  branches: Branch[];
  onNavigate: (page: PageRoute) => void;
}> = ({ branches, onNavigate }) => (
  <section className="info-page-section">
    <div className="container">
      <h1 className="catalog-heading">Доставка и самовывоз</h1>
      <div className="info-cards-grid">
        <article className="info-card">
          <h2>Самовывоз из филиалов</h2>
          <p>
            Бесплатная бронь на 48 часов в любом из {branches.length} ключевых пунктов сети.
            Книги в наличии готовы к выдаче в день заказа.
          </p>
        </article>
        <article className="info-card">
          <h2>Курьерская доставка</h2>
          <p>
            Доставка по городу в течение 1–2 дней. Фиксированная стоимость 5,00 Br,
            отслеживание статуса заказа в личном кабинете Litera ID.
          </p>
        </article>
        <article className="info-card">
          <h2>Онлайн-оплата и бонусы</h2>
          <p>
            Принимаем Mastercard, Visa, ЕРИП и бонусные баллы Litera Club. Возврат
            возможен в течение 14 дней при сохранности товарного вида.
          </p>
        </article>
      </div>
      <div className="info-cta-center">
        <button type="button" className="gold-filled-btn" onClick={() => onNavigate('catalog')}>
          Выбрать книги в каталоге
        </button>
      </div>
    </div>
  </section>
);

export const SellersView: React.FC<{
  onNavigate: (page: PageRoute) => void;
}> = ({ onNavigate }) => (
  <section className="info-page-section">
    <div className="container">
      <h1 className="catalog-heading">Продавцам и издательствам</h1>
      <div className="info-cards-grid">
        <article className="info-card">
          <h2>Единый складской учёт</h2>
          <p>
            REST API Litera синхронизирует остатки между центральным хабом «Платонова» и
            розничными точками с резервированием в реальном времени.
          </p>
        </article>
        <article className="info-card">
          <h2>Продвижение новинок</h2>
          <p>
            Размещение изданий в подборке «Наш выбор», оформление акций Special Offer и
            встроенный предпросмотр фрагментов для читателей.
          </p>
        </article>
        <article className="info-card">
          <h2>Партнёрская сеть</h2>
          <p>
            Приглашаем независимые издательства и переводческие бюро к сотрудничеству в
            рамках программы Litera Partners.
          </p>
        </article>
      </div>
      <div className="info-cta-center">
        <button type="button" className="gold-filled-btn" onClick={() => onNavigate('about')}>
          Контакты и филиалы
        </button>
      </div>
    </div>
  </section>
);
