# Road Assistance Backend

Next.js web приложение за платформа за пътна помощ. Включва backend API, frontend интерфейси за клиенти и диспечери, и интеграция с Supabase.

## 📋 Общ преглед

Това е основното web приложение на платформата, което включва:
- **Backend API**: Next.js Route Handlers за всички операции
- **Frontend**: Клиентски интерфейс за заявки, диспечерски dashboard
- **Database**: Supabase Postgres с RLS политики
- **Maps**: Leaflet + OpenStreetMap за визуализация
- **Notifications**: Viber-first стратегия със SMS fallback

## 🏗️ Архитектура

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (Postgres + Auth + RLS + Realtime)
- **Styling**: TailwindCSS
- **Maps**: Leaflet + OpenStreetMap
- **Hosting**: Vercel

### Структура на проекта

```
roadappback/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (customer)/         # Клиентски маршрути
│   │   │   └── request/        # Страница за заявка
│   │   ├── (dispatcher)/       # Диспечерски маршрути
│   │   │   ├── dashboard/      # Диспечерски dashboard
│   │   │   └── dispatch/       # Dispatch интерфейс
│   │   ├── driver/             # Шофьорски интерфейс
│   │   ├── track/              # Проследяване на поръчки
│   │   ├── api/                # API endpoints
│   │   │   ├── auth/           # Authentication
│   │   │   ├── orders/         # Order management
│   │   │   ├── dispatch/       # Dispatch logic
│   │   │   ├── driver/         # Driver endpoints
│   │   │   ├── geo/            # Geocoding & routing
│   │   │   ├── customer/       # Customer endpoints
│   │   │   ├── admin/          # Admin endpoints
│   │   │   ├── upload/         # File upload
│   │   │   └── track/          # Tracking
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home page
│   ├── components/             # React компоненти
│   │   └── maps/               # Map компоненти
│   ├── lib/                    # Helper библиотеки
│   │   ├── supabase/           # Supabase клиенти
│   │   ├── dispatch/           # Dispatch логика
│   │   ├── driver/             # Driver helper функции
│   │   ├── geo/                # Geo services
│   │   ├── notifications/      # Notification orchestrator
│   │   ├── profiles/           # Profile management
│   │   └── customer/           # Customer helpers
│   └── middleware.ts           # Auth middleware
├── supabase/                   # Supabase migrations
│   └── migrations/            # SQL migration файлове
├── docs/                       # Техническа документация
├── public/                     # Static assets
├── package.json
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## 🚀 Бърз старт

### Prerequisites
- Node.js 18+
- npm или yarn
- Supabase проект

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
```

### Environment Variables

Добавете следните променливи в `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Twilio (за OTP и SMS fallback)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_FROM=your-twilio-phone-number

# Viber (за notifications)
VIBER_BOT_TOKEN=your-viber-bot-token
VIBER_SENDER_NAME=your-sender-name

# Geo services (опционално, има defaults)
GEOCODER_PROVIDER=nominatim
GEOCODER_BASE_URL=https://nominatim.openstreetmap.org
ROUTING_BASE_URL=https://router.project-osrm.org
```

### Run Development Server

```bash
npm run dev
```

Приложението ще стартира на http://localhost:3000

### Build for Production

```bash
npm run build
npm start
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/request-otp` - Заявка за OTP код
- `POST /api/auth/verify-otp` - Верификация на OTP

### Orders
- `POST /api/orders` - Създаване на нова поръчка
- `GET /api/orders/[id]` - Взимане на поръчка по ID
- `POST /api/orders/[id]/status` - Промяна на статус

### Dispatch
- `POST /api/dispatch/suggest-driver` - Предложение за шофьор
- `POST /api/dispatch/assign` - Назначаване на шофьор

### Driver API
- `GET /api/driver/orders` - Списък с поръчки на шофьора
- `GET /api/driver/orders/active` - Активни поръчки
- `POST /api/driver/orders/[id]/accept` - Приемане на поръчка
- `POST /api/driver/orders/[id]/reject` - Отказ на поръчка
- `POST /api/driver/orders/[id]/status` - Промяна на статус
- `POST /api/driver/location` - Актуализация на локация
- `GET /api/driver/me` - Профил на шофьора
- `GET /api/driver/earnings` - Приходи на шофьора
- `GET /api/driver/vehicles` - Автомобили на шофьора
- `POST /api/driver/vehicles` - Добавяне на автомобил
- `PATCH /api/driver/vehicles` - Избор на активен автомобил

### Geo Services
- `POST /api/geo/geocode` - Геокодиране (адрес ↔ координати)
- `POST /api/geo/eta` - Изчисляване на ETA и разстояние

### Customer
- `GET /api/customer/session` - Информация за клиента

### Admin
- `GET /api/admin/drivers` - Списък с шофьори
- `GET /api/admin/drivers/[id]` - Детайли за шофьор
- `GET /api/admin/drivers/[id]/stats` - Статистика за шофьор
- `GET /api/admin/orders` - Списък с всички поръчки
- `GET /api/admin/users` - Списък с потребители

### Other
- `POST /api/upload` - Качване на файлове (снимки)
- `GET /api/track/[orderId]` - Проследяване на поръчка

За пълна API документация вижте `docs/API.md`.

## 🗄️ Database Schema

Основни таблици:
- `profiles` - Потребителски профили
- `drivers` - Шофьори
- `vehicles` - Автомобили
- `orders` - Поръчки
- `order_events` - Събития по поръчките
- `notifications` - Известия
- `service_areas` - Зони на обслужване
- `driver_earnings` - Приходи на шофьорите

Migrations се намират в `supabase/migrations/`. Вижте `docs/DB_SCHEMA.md` за детайли.

## 🔐 Security

- **Authentication**: Supabase Auth с phone OTP
- **Authorization**: Row-Level Security (RLS) по роли
- **Roles**: customer, driver, dispatcher, admin
- **Service Role**: Използва се само на server-side

Вижте `docs/SECURITY.md` за security best practices.

## 🗺️ Maps & Geo

- **Frontend**: Leaflet + OpenStreetMap tiles
- **Geocoding**: Nominatim (OpenStreetMap)
- **Routing**: OSRM (Open Source Routing Machine)
- **No Google Maps**: Избягваме платени услуги

## 📱 Frontend Pages

### Customer
- `/(customer)/request` - Страница за заявка с карта, GPS авто-детекция, качване на снимка

### Dispatcher
- `/(dispatcher)/dashboard` - Диспечерски dashboard със списък на поръчки
- `/(dispatcher)/dispatch` - Dispatch интерфейс за назначаване на шофьори

### Driver
- `/driver` - Шофьорски интерфейс

### Tracking
- `/track/[orderId]` - Публична страница за проследяване на поръчка

## 🧪 Testing

```bash
# Run tests (ако има конфигурирани)
npm test

# Lint
npm run lint
```

## 📦 Deployment

### Vercel Deployment

Проектът е конфигуриран за Vercel deployment:

1. Свържете репозиторито с Vercel
2. Set Root Directory: `roadappback/`
3. Добавете environment variables в Vercel dashboard
4. Deploy автоматично при push към main

Вижте `DEPLOYMENT_ARCHITECTURE.md` (в root директорията) и `docs/DEPLOYMENT.md` за детайли.

### Build Configuration

Проектът използва специална конфигурация за Vercel build:

- `.npmrc` с `legacy-peer-deps=true` за React/Leaflet съвместимост
- `next.config.mjs` с `ignoreDuringBuilds` за ESLint/TypeScript по време на MVP

## 📚 Документация

Вижте `docs/` директорията за детайлна техническа документация:
- `PRD.md` - Product Requirements
- `ARCHITECTURE.md` - Техническа архитектура
- `API.md` - API спецификация
- `DB_SCHEMA.md` - Database схема
- `SECURITY.md` - Security guide
- `DEPLOYMENT.md` - Deployment инструкции
- `TEST_PLAN.md` - Test план
- `OPERATIONS.md` - Operations и runbooks

## 🔄 Status

### ✅ Реализирано
- Next.js backend с Supabase интеграция
- OTP authentication
- Order management system
- Dispatch система с driver suggestion
- Geo services (geocoding, routing)
- Driver API endpoints
- Customer request page с карта
- Dispatcher dashboard
- Notification orchestrator (Viber + SMS fallback)
- File upload за снимки
- Tracking page

### 🚧 В развитие
- Пълна интеграция на Viber notifications
- Enhanced analytics
- Advanced reporting

## 🤝 Развитие

За да започнете разработка:

1. Клонирайте репозиторито
2. `cd roadappback`
3. `npm install`
4. Настройте `.env.local` с environment variables
5. `npm run dev`

## 📝 Notes

- Проектът използва Next.js App Router
- Всички API endpoints са serverless functions
- Database миграциите са в `supabase/migrations/`
- RLS политики са дефинирани в миграциите
- Leaflet карта се зарежда като client component с dynamic import

---

**Последна актуализация**: Май 2026
