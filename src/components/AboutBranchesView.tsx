import React from 'react';
import { Branch, PageRoute } from '../types/litera';

interface AboutBranchesViewProps {
  branches: Branch[];
  onNavigate: (page: PageRoute) => void;
}

export const AboutBranchesView: React.FC<AboutBranchesViewProps> = ({
  branches,
  onNavigate,
}) => (
  <section className="about-section">
    <div className="about-hero-dark">
      <div className="container">
        <span className="about-kicker">Книжная сеть нового поколения</span>
        <h1 className="about-heading">О нас</h1>
        <p className="about-lead">
          В <strong>Litera</strong> мы объединяем классическую культуру чтения и современные
          цифровые сервисы. Нас вдохновляет простое убеждение: книга — это не просто
          страницы, а пространство открытий, диалога и тишины.
        </p>

        <div className="about-stats-row">
          <div className="about-stat-card">
            <span className="stat-number">800+</span>
            <span className="stat-label">Книг в каталоге</span>
          </div>
          <div className="about-stat-card">
            <span className="stat-number">1 ТЫС.+</span>
            <span className="stat-label">Читателей</span>
          </div>
          <div className="about-stat-card">
            <span className="stat-number">50+</span>
            <span className="stat-label">Партнёрских филиалов</span>
          </div>
        </div>
      </div>
    </div>

    <div className="branches-band">
      <div className="container">
        <h2 className="branches-heading">Наши филиалы</h2>
        <div className="branches-grid">
          {branches.map((branch) => (
            <article key={branch.id} className="branch-card">
              <div className="branch-city-tag">{branch.city}</div>
              <h3 className="branch-name">{branch.name}</h3>
              <p className="branch-meta">{branch.address}</p>
              {branch.phone && <p className="branch-meta">{branch.phone}</p>}
              <p className="branch-hours">Режим работы: {branch.work_hours}</p>
              <button
                type="button"
                className="gold-outline-btn"
                onClick={() => onNavigate('catalog')}
              >
                Смотреть наличие книг
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  </section>
);
