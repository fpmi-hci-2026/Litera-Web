import React from 'react';
import { Book } from '../types/litera';

export const LiteraLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="litera-logo">
    <svg
      className="litera-logo-svg"
      width={compact ? 38 : 48}
      height={compact ? 30 : 38}
      viewBox="0 0 64 50"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 14C25 8 15 6 6 9V42C15 39 25 40 32 45C39 40 49 39 58 42V9C49 6 39 8 32 14Z"
        stroke="#E8DFCA"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 14V45"
        stroke="#D4A017"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M32 14C27 7 21 4 14 4V37C21 37 27 39 32 44"
        stroke="#E8DFCA"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M32 14C37 7 43 4 50 4V37C43 37 37 39 32 44"
        stroke="#E8DFCA"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M32 13L25 2L28 38"
        stroke="#D4A017"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <path
        d="M32 13L39 2L36 38"
        stroke="#D4A017"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
    </svg>
    <span className="litera-logo-text">Litera</span>
  </span>
);

export const HeroOpenBook: React.FC = () => (
  <div className="hero-book-artwork" aria-hidden="true">
    <svg viewBox="0 0 420 210" fill="none" className="hero-book-svg">
      <defs>
        <radialGradient id="bookGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#D4A017" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#0B0B0D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pageWarm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7E2" />
          <stop offset="60%" stopColor="#E9CFA0" />
          <stop offset="100%" stopColor="#B88E4A" />
        </linearGradient>
        <linearGradient id="pageShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F7E6C4" />
          <stop offset="100%" stopColor="#A97F3C" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="122" rx="185" ry="72" fill="url(#bookGlow)" />
      {/* Base shadow */}
      <ellipse cx="210" cy="188" rx="120" ry="12" fill="#000000" fillOpacity="0.45" />
      {/* Hardcover base */}
      <path
        d="M90 178L210 190L330 178L318 164L210 174L102 164L90 178Z"
        fill="#1F1B18"
        stroke="#8B6B2E"
        strokeWidth="1.5"
      />
      {/* Left stacked pages */}
      <path
        d="M96 164C128 150 175 152 210 174C178 142 135 132 104 146L96 164Z"
        fill="url(#pageShade)"
      />
      <path
        d="M104 146C140 128 182 136 210 172C184 128 146 112 114 126L104 146Z"
        fill="url(#pageWarm)"
      />
      {/* Right stacked pages */}
      <path
        d="M324 164C292 150 245 152 210 174C242 142 285 132 316 146L324 164Z"
        fill="url(#pageShade)"
      />
      <path
        d="M316 146C280 128 238 136 210 172C236 128 274 112 306 126L316 146Z"
        fill="url(#pageWarm)"
      />
      {/* Floating fan pages */}
      <path
        d="M210 170C194 118 160 80 132 62L144 50C174 72 200 118 210 170Z"
        fill="#FCEFD4"
        stroke="#C79F56"
        strokeWidth="0.8"
      />
      <path
        d="M210 170C202 108 184 62 164 36L178 30C198 62 208 112 210 170Z"
        fill="#FFF5DF"
        stroke="#C79F56"
        strokeWidth="0.8"
      />
      <path
        d="M210 170C218 108 236 62 256 36L242 30C222 62 212 112 210 170Z"
        fill="#FFF5DF"
        stroke="#C79F56"
        strokeWidth="0.8"
      />
      <path
        d="M210 170C226 118 260 80 288 62L276 50C246 72 220 118 210 170Z"
        fill="#FCEFD4"
        stroke="#C79F56"
        strokeWidth="0.8"
      />
      {/* Gold sparkles */}
      <circle cx="88" cy="58" r="3" fill="#F59E0B" fillOpacity="0.7" />
      <circle cx="342" cy="48" r="2.5" fill="#FBBF24" fillOpacity="0.8" />
      <circle cx="132" cy="24" r="2" fill="#FDE68A" fillOpacity="0.75" />
      <circle cx="295" cy="22" r="3.5" fill="#D4A017" fillOpacity="0.65" />
    </svg>
  </div>
);

export const TornPaperDivider: React.FC = () => (
  <div className="torn-paper-divider" aria-hidden="true">
    <svg viewBox="0 0 1440 84" preserveAspectRatio="none" className="torn-paper-svg">
      <path
        d="M0,48 L48,38 L95,52 L145,35 L198,46 L252,30 L306,44 L365,33 L420,49 L478,34 L535,44 L590,30 L648,47 L705,36 L760,48 L818,32 L874,45 L932,33 L990,46 L1045,34 L1102,48 L1160,31 L1218,44 L1275,34 L1332,47 L1388,36 L1440,46 L1440,84 L0,84 Z"
        fill="#FFFFFF"
      />
    </svg>
  </div>
);

export const BookshelfVisual: React.FC = () => {
  const spines = [
    { h: 122, w: 18, c: '#2B5B6C', t: 'A' },
    { h: 136, w: 20, c: '#B84A39', t: 'B' },
    { h: 112, w: 16, c: '#D4A017', t: 'C' },
    { h: 130, w: 22, c: '#3A6B5C', t: 'D' },
    { h: 118, w: 17, c: '#7C3AED', t: 'E' },
    { h: 140, w: 21, c: '#1E3A5F', t: 'F' },
    { h: 126, w: 18, c: '#C27D38', t: 'G' },
    { h: 114, w: 19, c: '#6B2D5C', t: 'H' },
    { h: 134, w: 20, c: '#2D6A4F', t: 'I' },
    { h: 120, w: 17, c: '#9B2226', t: 'J' },
    { h: 138, w: 22, c: '#334155', t: 'K' },
    { h: 116, w: 18, c: '#CA8A04', t: 'L' },
    { h: 128, w: 19, c: '#475569', t: 'M' },
  ];

  return (
    <div className="bookshelf-visual" aria-hidden="true">
      <div className="bookshelf-tagline">FIND MAGIC WITHIN THE PAGES</div>
      <svg viewBox="0 0 420 200" fill="none" className="bookshelf-svg">
        <defs>
          <linearGradient id="shelfWood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D4525" />
            <stop offset="50%" stopColor="#9C6639" />
            <stop offset="100%" stopColor="#5C371C" />
          </linearGradient>
        </defs>
        <ellipse cx="210" cy="110" rx="180" ry="70" fill="#D4A017" fillOpacity="0.09" />
        {spines.map((spine, idx) => {
          const x = 36 + idx * 25;
          const y = 160 - spine.h;
          return (
            <g key={spine.t}>
              <rect
                x={x}
                y={y}
                width={spine.w}
                height={spine.h}
                rx="2"
                fill={spine.c}
                stroke="#0F0F12"
                strokeWidth="1.2"
              />
              <rect x={x + 3} y={y + 12} width={spine.w - 6} height="3" fill="#FDE68A" fillOpacity="0.6" />
              <rect x={x + 3} y={y + spine.h - 16} width={spine.w - 6} height="2" fill="#FFFFFF" fillOpacity="0.35" />
            </g>
          );
        })}
        {/* Wooden shelf */}
        <rect x="20" y="160" width="380" height="14" rx="3" fill="url(#shelfWood)" />
        <rect x="20" y="174" width="380" height="4" fill="#3B2110" />
        {/* Gold vase / accent */}
        <path d="M372 132C368 142 368 154 374 160H388C394 154 394 142 390 132H372Z" fill="#D4A017" />
        <path d="M381 132L375 104M381 132L386 100M381 132L392 108" stroke="#EAB308" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

export const BookCoverCard: React.FC<{ book: Book; size?: 'sm' | 'md' | 'lg' }> = ({
  book,
  size = 'md',
}) => {
  const theme = book.cover_theme ?? {
    bg: '#2A3342',
    accent: '#D4A017',
    text: '#FFFFFF',
    motif: 'classic',
  };

  return (
    <div
      className={`book-cover-art book-cover-${size}`}
      style={{
        background: `linear-gradient(155deg, ${theme.bg} 0%, #141418 135%)`,
        color: theme.text,
      }}
    >
      {/* Decorative cover motif */}
      <svg className="book-cover-motif" viewBox="0 0 180 250" fill="none" aria-hidden="true">
        {theme.motif === 'terracotta' && (
          <>
            <circle cx="90" cy="76" r="46" fill={theme.accent} fillOpacity="0.45" />
            <path d="M40 165Q90 120 140 165V230H40Z" fill={theme.accent} fillOpacity="0.55" />
            <circle cx="90" cy="76" r="24" stroke="#FFF8EE" strokeWidth="1.4" strokeDasharray="3 3" />
          </>
        )}
        {theme.motif === 'ochre' && (
          <>
            <rect x="18" y="42" width="54" height="170" fill={theme.accent} fillOpacity="0.72" />
            <circle cx="118" cy="112" r="36" fill="#FDE68A" fillOpacity="0.42" />
          </>
        )}
        {theme.motif === 'foliage' && (
          <>
            <path d="M22 220C55 150 110 140 158 70" stroke={theme.accent} strokeWidth="6" strokeLinecap="round" />
            <path d="M48 220C80 165 128 160 162 118" stroke="#F4A261" strokeWidth="4" strokeLinecap="round" />
            <circle cx="132" cy="72" r="26" fill={theme.accent} fillOpacity="0.35" />
          </>
        )}
        {theme.motif === 'portrait' && (
          <>
            <ellipse cx="90" cy="96" rx="46" ry="56" fill="#E8E4D9" fillOpacity="0.88" />
            <circle cx="90" cy="84" r="22" fill={theme.accent} fillOpacity="0.55" />
            <path d="M52 142C64 118 116 118 128 142" fill={theme.accent} fillOpacity="0.45" />
          </>
        )}
        {theme.motif === 'ornate' && (
          <>
            <rect x="14" y="14" width="152" height="222" rx="6" stroke={theme.accent} strokeWidth="3" />
            <rect x="22" y="22" width="136" height="206" rx="4" stroke={theme.accent} strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="90" cy="128" r="44" fill={theme.accent} fillOpacity="0.22" />
          </>
        )}
        {theme.motif === 'star' && (
          <>
            <polygon
              points="90,42 106,86 152,86 114,114 128,158 90,132 52,158 66,114 28,86 74,86"
              fill={theme.accent}
              fillOpacity="0.82"
            />
          </>
        )}
        {theme.motif === 'silhouette' && (
          <>
            <rect x="18" y="34" width="144" height="14" fill={theme.accent} />
            <rect x="18" y="56" width="144" height="10" fill="#FDE68A" fillOpacity="0.85" />
            <path d="M55 230L82 145H98L125 230Z" fill={theme.accent} fillOpacity="0.6" />
          </>
        )}
        {(theme.motif === 'code' || theme.motif === 'classic') && (
          <>
            <rect x="16" y="18" width="148" height="214" rx="4" stroke={theme.accent} strokeWidth="1.8" strokeOpacity="0.7" />
            <circle cx="90" cy="148" r="34" stroke={theme.accent} strokeWidth="1.4" strokeOpacity="0.5" />
            <path d="M40 148H140" stroke={theme.accent} strokeWidth="1" strokeOpacity="0.4" />
          </>
        )}
      </svg>

      {book.special_offer && (
        <div className="special-offer-ribbon">SPECIAL OFFER</div>
      )}

      <div className="book-cover-content">
        <span className="book-cover-author-top">{book.author}</span>
        <span className="book-cover-title-center">{book.title}</span>
        <span className="book-cover-badge">{book.genre_label || 'Litera'}</span>
      </div>
    </div>
  );
};

export const BookSpreadPreview: React.FC<{ book: Book }> = ({ book }) => (
  <div className="book-spread-card">
    <div className="book-spread-left">
      <div className="book-spread-promo">
        <span className="book-spread-kicker">DISCOVER GREAT</span>
        <span className="book-spread-big">READS</span>
        <span className="book-spread-price-tag">
          {book.discount_price ? `${book.discount_price.toFixed(0)} Br` : `${book.price.toFixed(0)} Br`}
        </span>
      </div>
      <div className="book-spread-mini-cover">
        <BookCoverCard book={book} size="sm" />
      </div>
    </div>
    <div className="book-spread-spine" />
    <div className="book-spread-right">
      <p className="book-spread-excerpt-title">{book.title}</p>
      <p className="book-spread-excerpt-lines">
        Открывайте страницы любимых историй. Каждое издание в коллекции Litera
        проходит бережный отбор редакции, чтобы подарить вам вдохновение и
        удовольствие от чтения.
      </p>
      <div className="book-spread-floral" aria-hidden="true">✿</div>
    </div>
  </div>
);

export const CartPromoBanner: React.FC = () => (
  <aside className="cart-promo-banner" aria-label="Специальное предложение по картам">
    <div className="cart-promo-top-badge">Litera Club</div>
    <h3 className="cart-promo-title">
      Enjoy Special Discounts with <strong>Mastercard &amp; Visa!</strong>
    </h3>
    <p className="cart-promo-sub">
      Available at:
      <br />
      ТЦ Галерея · ТЦ Dana Mall
      <br />
      KCC &amp; BMICH Book Fair
    </p>
    <div className="cart-promo-illustration" aria-hidden="true">
      <svg viewBox="0 0 180 140" fill="none" className="cart-promo-svg">
        <circle cx="90" cy="54" r="32" fill="#FDE68A" fillOpacity="0.22" />
        <rect x="40" y="64" width="100" height="62" rx="10" fill="#F59E0B" />
        <path d="M54 78L90 92L126 78V116L90 124L54 116V78Z" fill="#FFFBEB" />
        <path d="M90 92V124" stroke="#D97706" strokeWidth="2" />
        <circle cx="90" cy="48" r="18" fill="#FDBA74" />
        <path d="M72 44C74 30 106 30 108 44" fill="#1F2937" />
        <circle cx="84" cy="48" r="2" fill="#111827" />
        <circle cx="96" cy="48" r="2" fill="#111827" />
      </svg>
    </div>
  </aside>
);
