import React, { useMemo, useState } from 'react';
import { formatPriceBr } from '../api/literaApi';
import { Book, Branch } from '../types/litera';

interface AiAssistantWidgetProps {
  books: Book[];
  branches: Branch[];
  cartCount: number;
  cartTotal: number;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  books?: Book[];
}

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "litera-bookstore": {
      "command": "python3",
      "args": ["/path/to/Litera/mcp-server/server.py", "--db-path", "/path/to/Litera-Server/litera.db"]
    }
  }
}`;

const QUICK_PROMPTS = [
  'Посоветуй книгу по программированию',
  'Что есть со скидкой до 35 Br?',
  'Где доступен самовывоз в Минске?',
  'Сколько стоит доставка?',
];

export const AiAssistantWidget: React.FC<AiAssistantWidgetProps> = ({
  books,
  branches,
  cartCount,
  cartTotal,
  onSelectBook,
  onAddToCart,
}) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'mcp'>('chat');
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Привет! Я Litera AI — ассистент книжного магазина. Помогу подобрать книгу, проверить наличие в филиалах или подключить наш MCP-сервер к вашему ИИ-клиенту.',
    },
  ]);

  const discountedBooks = useMemo(
    () => books.filter((b) => typeof b.discount_price === 'number' && b.discount_price < b.price),
    [books],
  );

  const buildReply = (queryRaw: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = queryRaw.trim().toLowerCase();

    if (q.includes('доставк') || q.includes('самовывоз') || q.includes('филиал') || q.includes('минск')) {
      const branchNames = branches.slice(0, 4).map((b) => `• ${b.name} (${b.address}, ${b.work_hours})`).join('\n');
      return {
        text: `Самовывоз из наших филиалов бесплатный (0,00 Br), курьерская доставка по Минску — 5,00 Br. Сейчас активны пункты:\n${branchNames}`,
      };
    }

    if (q.includes('корзин') || q.includes('заказ')) {
      return {
        text:
          cartCount > 0
            ? `В вашей корзине сейчас ${cartCount} поз. на сумму ${formatPriceBr(cartTotal)}. Можете перейти в раздел «Корзина» для выбора самовывоза или доставки.`
            : 'Ваша корзина пока пуста. Напишите название книги или жанр — я подберу варианты.',
      };
    }

    if (q.includes('скидк') || q.includes('акци') || q.includes('дешев') || q.includes('35')) {
      const picks = (discountedBooks.length > 0 ? discountedBooks : books)
        .filter((b) => (b.discount_price ?? b.price) <= 35)
        .slice(0, 3);
      return {
        text:
          picks.length > 0
            ? `Вот выгодные издания до 35,00 Br (включая позиции со скидкой):`
            : 'Вот актуальные предложения из витрины «Наш выбор»:',
        books: picks.length > 0 ? picks : books.slice(0, 3),
      };
    }

    if (q.includes('программ') || q.includes('код') || q.includes('алгоритм') || q.includes('it')) {
      const picks = books.filter(
        (b) =>
          b.filter_tag === 'programming' ||
          b.title.toLowerCase().includes('код') ||
          b.title.toLowerCase().includes('алгоритм'),
      );
      return {
        text: 'По разработке и алгоритмам рекомендую следующие книги из каталога Litera:',
        books: (picks.length > 0 ? picks : books).slice(0, 3),
      };
    }

    const matched = books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.genre_label ?? '').toLowerCase().includes(q),
    );

    if (matched.length > 0) {
      return {
        text: `Найдено книг по запросу «${queryRaw.trim()}»: ${matched.length}. Показываю лучшие совпадения:`,
        books: matched.slice(0, 3),
      };
    }

    return {
      text: 'По вашему запросу точных совпадений не нашлось, но обратите внимание на бестселлеры редакции:',
      books: books.slice(0, 3),
    };
  };

  const handleSend = (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    const reply = buildReply(clean);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      ...reply,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
  };

  const handleCopyMcp = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(MCP_CONFIG_SNIPPET);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="ai-widget-root">
      {open && (
        <section
          className="ai-panel"
          role="dialog"
          aria-label="ИИ-ассистент Litera и подключение MCP"
          data-testid="ai-assistant-panel"
        >
          <div className="ai-panel-header">
            <div>
              <h2 className="ai-panel-title">Litera AI &amp; MCP</h2>
              <p className="ai-panel-subtitle">Умный подбор книг и интеграция агентов</p>
            </div>
            <button
              type="button"
              className="ai-close-btn"
              onClick={() => setOpen(false)}
              aria-label="Закрыть ИИ-ассистент"
            >
              ✕
            </button>
          </div>

          <div className="ai-tabs" role="tablist" aria-label="Режимы ИИ-ассистента">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'chat'}
              className={`ai-tab-btn${activeTab === 'chat' ? ' ai-tab-btn-active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              AI-чат
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mcp'}
              className={`ai-tab-btn${activeTab === 'mcp' ? ' ai-tab-btn-active' : ''}`}
              onClick={() => setActiveTab('mcp')}
            >
              Подключение MCP
            </button>
          </div>

          {activeTab === 'chat' ? (
            <div className="ai-chat-body">
              <div className="ai-messages" aria-live="polite">
                {messages.map((msg) => (
                  <div key={msg.id} className={`ai-msg ai-msg-${msg.sender}`}>
                    <p className="ai-msg-text">{msg.text}</p>
                    {msg.books && msg.books.length > 0 && (
                      <div className="ai-book-list">
                        {msg.books.map((book) => (
                          <div key={book.id} className="ai-book-card">
                            <div className="ai-book-info">
                              <strong>{book.title}</strong>
                              <span>
                                {book.author} · {formatPriceBr(book.discount_price ?? book.price)}
                              </span>
                            </div>
                            <div className="ai-book-actions">
                              <button
                                type="button"
                                className="ai-mini-btn"
                                onClick={() => {
                                  onSelectBook(book);
                                  setOpen(false);
                                }}
                              >
                                Открыть
                              </button>
                              <button
                                type="button"
                                className="ai-mini-btn ai-mini-btn-gold"
                                onClick={() => onAddToCart(book)}
                              >
                                В корзину
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="ai-quick-chips">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-chip-btn"
                    onClick={() => handleSend(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                className="ai-input-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
              >
                <label htmlFor="ai-chat-input" className="sr-only">
                  Вопрос для Litera AI
                </label>
                <input
                  id="ai-chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Спросите о книге, скидке или филиале..."
                />
                <button type="submit" className="btn-gold ai-send-btn">
                  Отправить
                </button>
              </form>
            </div>
          ) : (
            <div className="ai-mcp-body" data-testid="mcp-guide-panel">
              <p className="ai-mcp-intro">
                Подключите локальный сервер <strong>litera-bookstore-mcp-server</strong> (JSON-RPC 2.0 / stdio) к
                Claude Desktop, Cursor или MCP Inspector для прямого поиска по БД проекта и оформления заказов.
              </p>
              <ul className="ai-mcp-list">
                <li>
                  <strong>Tools:</strong> <code>search_books</code>, <code>check_inventory</code>,{' '}
                  <code>create_order</code>, <code>cancel_order</code>
                </li>
                <li>
                  <strong>Resources:</strong> <code>books://catalog</code>, <code>orders://recent</code>
                </li>
                <li>
                  <strong>Инспектор:</strong> <code>npx @modelcontextprotocol/inspector python3 server.py</code>
                </li>
              </ul>
              <pre className="ai-mcp-code">
                <code>{MCP_CONFIG_SNIPPET}</code>
              </pre>
              <button type="button" className="btn-gold ai-copy-btn" onClick={handleCopyMcp}>
                {copied ? 'Конфигурация скопирована ✓' : 'Скопировать claude_desktop_config.json'}
              </button>
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        className="ai-launcher-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Открыть ИИ-ассистент Litera"
        data-testid="ai-launcher-btn"
      >
        <span aria-hidden="true">✦</span>
        <span>Litera AI</span>
      </button>
    </div>
  );
};
