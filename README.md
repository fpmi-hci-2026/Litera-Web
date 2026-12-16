# Litera-Web

[![CI](https://github.com/FPMI-HCI-2026/Litera-Web/actions/workflows/ci.yml/badge.svg)](https://github.com/FPMI-HCI-2026/Litera-Web/actions/workflows/ci.yml)

Веб-приложение **Litera** — фронтенд кроссплатформенного книжного онлайн-магазина (React 18 + Vite + TypeScript), реализованный по макетам Figma и спецификации OpenAPI 3.0.3 (`Litera`).

## Возможности

- **Главная страница**: тёмный обсидиановый Hero-экран (`Мир книг ждёт вас!`) с золотым поиском, арт-разворотом книги и рваной белой линией перехода, витрина **«Наш выбор»** (4 колонки, бейджи `SPECIAL OFFER`, пагинация точками), промо-блок (`800+`, `1 ТЫС.+`, `50+`) и футер.
- **Каталог (`Все книги — здесь`)**: чекбокс-фильтры (`Все`, `Романы`, `Переводы`, `Детские книги`, `Программирование`), полнотекстовый поиск, фильтр наличия, сортировка, сброс фильтров, пагинация, обработка состояний загрузки/ошибки (500 + Повторить) и плавающая кнопка корзины (FAB).
- **Карточка книги**: двухпанельный сплит-дизайн (чёрный / белый), интерактивный ридер ознакомительного фрагмента (`GET /books/{id}/preview`), переключение языка описания, остатки по филиалам (`GET /inventory/{book_id}`).
- **Корзина и чекаут (`Ваша корзина`)**: промо-баннер, степпер количества, переключение **Самовывоз / Курьерская доставка (+5,00 Br)** с живым пересчётом итога, клиентская валидация и оформление заказа (`POST /orders`).
- **Панель администратора (`/admin`)**: RBAC-защита (гость / `CUSTOMER` 403 / `ADMIN`) и CRUD-управление книгами (`POST / PUT / DELETE /api/v1/books`).
- **ИИ-ассистент (`Litera AI & MCP`)**: встроенный чат-виджет подбора книг и инструкция подключения локального MCP-сервера.

## Локальный запуск

```bash
npm install
cp .env.example .env
npm run dev
```

Приложение откроется на `http://localhost:5173`.

## Переменные окружения (`.env`)

| Переменная | Описание | Значение по умолчанию |
|---|---|---|
| `BASE_URL` | Базовый URL фронтенда для Playwright | `http://127.0.0.1:4173` |
| `API_URL` | Базовый URL REST API для API-тестов и `auth.setup.ts` | `http://127.0.0.1:8000/api/v1` |
| `VITE_API_URL` | URL REST API, вшиваемый при сборке Vite | `http://localhost:8000/api/v1` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Учётные данные администратора для E2E | `admin@litera.by` |
| `CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD` | Учётные данные покупателя для E2E | `customer@litera.by` |

## Проверки и сборка

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
```

## E2E, API, Visual & Accessibility тестирование (Playwright)

### Стек

- **Playwright** (`@playwright/test`): Chromium Desktop (`1440x900`), Firefox Desktop (`1440x900`), Chromium Mobile (`375x812`).
- **Page Object Model (POM)** в `e2e/pages/`: `BasePage`, `HeaderComponent`, `HomePage`, `CatalogPage`, `BookDetailPage`, `CartPage`, `AuthModal`, `AdminBooksPage`, `AiAssistantPage` (семантические локаторы, Fluent Interface, без `expect()` и `waitForTimeout()` внутри Page Objects).
- **Fixtures** в `e2e/fixtures/`: `auth.setup.ts` (сохраняет `storageState` для `admin` и `customer`), `apiHelper.ts` (изоляция тестовых данных через REST API).
- **Zod** (`e2e/tests/api.spec.ts`): контрактная валидация ответов API.
- **Axe-core** (`@axe-core/playwright`, `e2e/tests/a11y.spec.ts`): проверка WCAG 2.1 A/AA.
- **Visual Regression** (`e2e/tests/visual.spec.ts`): `toHaveScreenshot()` для Desktop и Mobile.
- **Отчёты**: HTML (`e2e/reports/html`), JUnit XML (`e2e/reports/junit.xml`), Allure (`e2e/reports/allure-results`).

### Команды запуска E2E

```bash
# Установка браузеров (один раз)
npx playwright install chromium firefox

# Запуск всех тестов (headless)
npm run test:e2e

# Запуск в UI-режиме / headed-режиме
npm run test:e2e:ui
npm run test:e2e:headed

# Запуск для конкретного браузера / профиля
npm run test:e2e:chromium
npm run test:e2e:firefox
npm run test:e2e:mobile

# Запуск конкретного файла или тега
npx playwright test e2e/tests/api.spec.ts
npx playwright test --grep @regression

# Просмотр HTML-отчёта
npm run test:e2e:report
```

## Docker

```bash
docker build -t litera-web .
docker run -p 8080:80 litera-web
```

## Деплой

- **Vercel**: настроен через [`vercel.json`](./vercel.json).
- **GitHub Pages & CI**: автоматическая сборка, тесты и деплой в [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).
- **SonarCloud**: конфигурация в [`sonar-project.properties`](./sonar-project.properties).
