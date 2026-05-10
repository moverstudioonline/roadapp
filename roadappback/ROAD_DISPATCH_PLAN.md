# ROAD DISPATCH PLATFORM — Пълен план за реализация

**Дата:** 7 май 2026  
**Език:** български  
**Версия:** v3 (Leaflet + OpenStreetMap)

---

## 1) Цел

Изграждане на платформа за пътна помощ с бързо диспечиране, проследяване в реално време и надеждна комуникация с клиенти и шофьори.

---

## 2) Фиксирани технологични решения

- **Frontend:** Next.js (App Router)
- **Hosting:** Vercel
- **Backend/API:** Next.js Route Handlers (serverless)
- **Database + Auth:** Supabase (Postgres + Auth + RLS + Realtime)
- **OTP:** Supabase Auth + Twilio (SMS OTP)
- **Нотификации:** Viber (основен канал) + Twilio SMS (fallback)
- **Карти:** Leaflet + OpenStreetMap (без Google Maps)
- **Геокодиране/маршрути (безплатни):** Nominatim/Photon + OSRM (или Valhalla)

> Планът не използва custom JWT auth и не използва React + Vite като основен стек.

---

## 3) Архитектура

```text
Клиент/Шофьор/Диспечер UI (Next.js)
  -> API Route Handlers (/api/*)
    -> Supabase (Auth, Postgres, Realtime, RLS)
    -> Notification Orchestrator (Viber -> SMS fallback)
    -> Geo Services (Nominatim/Photon + OSRM)
  -> Leaflet + OSM за карта и избор на координати
```

---

## 4) Структура на проекта

```text
road-assistance/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   │   ├── (public)/login
│       │   │   ├── (public)/otp
│       │   │   ├── (customer)/
│       │   │   ├── (driver)/
│       │   │   ├── (dispatcher)/
│       │   │   └── api/
│       │   │       ├── auth/
│       │   │       ├── orders/
│       │   │       ├── dispatch/
│       │   │       ├── notifications/
│       │   │       └── geo/
│       │   ├── components/maps/
│       │   │   └── MapComponent.tsx
│       │   ├── lib/
│       │   │   ├── supabase/
│       │   │   ├── notifications/
│       │   │   └── geo/
│       │   └── middleware.ts
│       └── package.json
├── supabase/
│   ├── migrations/
│   └── seeds/
└── .env.example
```

---

## 5) Данни и домейн модел (MVP)

### Таблици
- `profiles`
- `drivers`
- `vehicles`
- `orders`
- `order_events`
- `notifications`
- `service_areas`

### Статуси на поръчка
- `new`
- `assigned`
- `on_route`
- `arrived`
- `completed`
- `cancelled`

---

## 6) Сигурност и достъп

- Supabase RLS по роли: `customer`, `driver`, `dispatcher`, `admin`.
- Клиент вижда само свои поръчки.
- Шофьор вижда само назначени поръчки.
- Диспечер/админ виждат всички оперативни записи.
- Всички ключови действия се записват в `order_events`.

---

## 7) API повърхност (Next.js Route Handlers)

### Auth
- `POST /api/auth/request-otp`
- `POST /api/auth/verify-otp`

### Orders
- `POST /api/orders`
- `GET /api/orders/:id`
- `POST /api/orders/:id/assign`
- `POST /api/orders/:id/status`

### Dispatch
- `POST /api/dispatch/suggest-driver`

### Notifications
- `POST /api/notifications/send`
- `POST /api/webhooks/twilio`
- `POST /api/webhooks/viber`

### Geo
- `POST /api/geo/geocode` (Nominatim/Photon)
- `POST /api/geo/eta` (OSRM/Valhalla)

---

## 8) Карти и геолокация (Leaflet + OSM)

### Frontend
- `react-leaflet` карта в client component.
- Dynamic import (`ssr: false`) в Next.js.
- Избор на координати с клик върху картата.
- Маркер на текущ избор и live маркери за шофьори.

### Backend/API
- Геокодиране на адреси чрез Nominatim/Photon.
- ETA и маршрути чрез OSRM/Valhalla.
- Кеширане на гео резултати за по-нисък latency.

### Ограничения и решение
- Leaflet няма вградено адресно търсене.
- Добавяме geocoder компонент (напр. Leaflet Control Geocoder) или отделно поле с backend geocoding.

---

## 9) Нотификации (Viber-first)

1. Изпраща се Viber.
2. При неуспех/timeout се изпраща Twilio SMS.
3. Всичко се записва в `notifications`.
4. Използва се idempotency ключ за защита от дублиране.

---

## 10) Roadmap (10 седмици)

### Седмица 1
- Next.js bootstrap и Vercel.
- Supabase setup и първи migration-и.
- Базови RLS политики.

### Седмица 2
- OTP вход със Supabase + Twilio.
- Роли и защитени маршрути.

### Седмица 3
- Създаване на поръчка и lifecycle.
- `order_events` и audit записи.

### Седмица 4
- Dispatch логика (nearest + натоварване + SLA).
- Ръчно потвърждение от диспечер.

### Седмица 5
- Leaflet + OSM карта в клиентския поток.
- Избор на локация и визуализация на маркери.

### Седмица 6
- Geo API (geocode + ETA) с Nominatim/Photon и OSRM.
- Кеширане и rate limiting.

### Седмица 7
- Driver поток: приемане/отказ, статуси, live обновления.

### Седмица 8
- Customer поток: проследяване, история, feedback.

### Седмица 9
- E2E тестове, security review, наблюдаемост.

### Седмица 10
- Production readiness, rollback план, soft launch.

---

## 11) Критерии за MVP

- Вход с телефон и OTP чрез Supabase.
- Диспечер назначава поръчка за < 1 минута.
- Клиентът вижда координати и статус в реално време.
- Известия: Viber приоритетно, SMS fallback при нужда.
- Audit trail за всички критични събития.

---

## 12) Env променливи

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM=

VIBER_BOT_TOKEN=
VIBER_SENDER_NAME=

GEOCODER_PROVIDER=nominatim
GEOCODER_BASE_URL=https://nominatim.openstreetmap.org
ROUTING_BASE_URL=https://router.project-osrm.org
```

---

## 13) Рискове и мерки

- **Безплатни geo услуги:** възможни rate limits -> кеш + backoff + secondary provider.
- **SMS разход:** Viber-first стратегия.
- **RLS грешки:** задължителни интеграционни тестове на роли.
- **Неточни адреси:** geocoding валидация + ръчен избор на точка на карта.

---

## 14) Следващи стъпки

1. Инсталирай Leaflet пакетите в root проекта.
2. Добави `MapComponent.tsx` като client component.
3. Вмъкни картата в customer страницата чрез dynamic import (`ssr: false`).
4. Свържи избраните координати с `POST /api/orders`.
5. Добави backend geocoding endpoint и кеширане.

---

**Last Updated:** May 7, 2026
# ROAD DISPATCH PLATFORM — Пълен план за реализация

**Дата:** 7 май 2026  
**Език на документа:** български  
**Статус:** Актуализиран план (v2)  

---

## 1) Цел на проекта

Да се изгради платформа за пътна помощ с:
- бързо създаване и обработка на поръчки;
- интелигентно/ръчно разпределяне на шофьори;
- проследяване в реално време;
- надеждна аутентикация с телефон и OTP;
- евтини и устойчиви известия (Viber + SMS fallback).

---

## 2) Задължителни технологични решения (фиксирани)

- **Frontend:** Next.js (App Router)
- **Hosting:** Vercel (вкл. serverless функции чрез Route Handlers)
- **Database + Auth:** Supabase (Postgres + Auth + RLS + Realtime)
- **OTP:** Supabase Auth с Twilio provider (SMS)
- **Нотификации:** Viber като основен канал, Twilio SMS като резервен
- **Карти и гео логика:** Google Maps Platform

> Този план **не използва custom JWT auth** и **не използва React + Vite** като основен стек.

---

## 3) Архитектура (целева)

```text
Потребители/Роли
  - Клиент
  - Шофьор
  - Диспечер
  - Администратор

Frontend (Next.js)
  - Клиентски екран за заявка/статус
  - Шофьорски екран за приемане/статуси
  - Диспечерско табло
  - Route Handlers (/api/*)

Core Services
  - Auth (Supabase Phone OTP)
  - Orders (lifecycle)
  - Dispatch (nearest-driver + правила)
  - Notifications (Viber first, SMS fallback)
  - Geo (geocoding, ETA, distance)

Data Layer
  - Supabase Postgres
  - RLS политики по роли
  - Supabase Realtime за live обновления
```

---

## 4) Структура на проекта

```text
road-assistance/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   │   ├── (public)/login
│       │   │   ├── (public)/otp
│       │   │   ├── (customer)/
│       │   │   ├── (driver)/
│       │   │   ├── (dispatcher)/
│       │   │   └── api/
│       │   │       ├── auth/
│       │   │       ├── orders/
│       │   │       ├── dispatch/
│       │   │       ├── notifications/
│       │   │       └── geo/
│       │   ├── lib/
│       │   │   ├── supabase/
│       │   │   ├── notifications/
│       │   │   └── maps/
│       │   └── middleware.ts
│       ├── package.json
│       └── next.config.mjs
├── supabase/
│   ├── migrations/
│   ├── seeds/
│   └── config.toml
└── .env.example
```

---

## 5) Модел на данните (MVP)

### Основни таблици
- `profiles` — потребителски профили и роли
- `drivers` — състояние и позиция на шофьори
- `vehicles` — информация за автомобилите
- `orders` — поръчки и текущ статус
- `order_events` — журнал на събитията по поръчката
- `notifications` — история на изпратени известия
- `service_areas` — зони на обслужване

### Статуси на поръчка
- `new`
- `assigned`
- `on_route`
- `arrived`
- `completed`
- `cancelled`

---

## 6) Сигурност и достъп (RLS)

### Принципи
- Клиент вижда само своите поръчки.
- Шофьор вижда само назначените към него поръчки.
- Диспечер и админ виждат всички оперативни данни.
- Всяко събитие и нотификация се записват с audit следа.

### Auth
- Login само с телефонен номер + OTP.
- Session/token управление от Supabase.
- Без custom JWT middleware и без собствена логика за refresh токени.

---

## 7) API (Next.js Route Handlers)

### Auth
- `POST /api/auth/request-otp`
- `POST /api/auth/verify-otp`

### Orders
- `POST /api/orders`
- `GET /api/orders/:id`
- `POST /api/orders/:id/assign`
- `POST /api/orders/:id/status`

### Dispatch
- `POST /api/dispatch/suggest-driver`

### Notifications
- `POST /api/notifications/send`
- `POST /api/webhooks/twilio`
- `POST /api/webhooks/viber`

### Geo
- `POST /api/geo/eta`
- `POST /api/geo/geocode`

---

## 8) Нотификации (Viber-first стратегия)

### Канална стратегия
1. Първо се изпраща Viber съобщение.
2. Ако има грешка/timeout, се прави fallback към Twilio SMS.
3. Всеки опит се записва в `notifications`.
4. Използва се idempotency ключ, за да няма дублирани съобщения.

### Типове събития
- нова поръчка;
- назначен шофьор;
- шофьор на път;
- шофьор пристигнал;
- поръчка завършена/отказана.

---

## 9) Google Maps и геолокация

- Frontend: визуализация на карта, маркери, live позиция.
- Backend/API: geocoding, ETA, distance matrix.
- Dispatch: избор на най-подходящ шофьор по разстояние, натоварване и SLA.
- Оптимизация: кеширане на заявки и контрол на quota/rate limits.

---

## 10) Подробен roadmap (10 седмици)

### Седмица 1: Основа
- Next.js проект и Vercel свързване.
- Supabase проект (dev/staging/prod).
- Начални migration-и и базови RLS политики.
- Базов layout и ролева навигация.

### Седмица 2: Аутентикация и профили
- Supabase Phone OTP flow.
- Профили: клиент/шофьор/диспечер.
- Middleware за защита на route-ове.
- Audit записи за auth действия.

### Седмица 3: Поръчки и жизнен цикъл
- `POST /api/orders` и основни transition-и.
- `order_events` за всяка критична промяна.
- Диспечерски списък с приоритети.

### Седмица 4: Dispatch ядро
- Алгоритъм за избор на най-близки шофьори.
- Ръчно потвърждение от диспечер (human-in-the-loop).
- Reassign механизъм при отказ/timeout.

### Седмица 5: Карта и проследяване
- Google Maps във frontend.
- Live локация на шофьори.
- ETA към клиента и диспечера.

### Седмица 6: Нотификации
- Viber provider интеграция.
- Twilio SMS fallback.
- Шаблони на съобщения и retry политика.

### Седмица 7: Driver поток
- Приемане/отказ на задача.
- Промяна на статусите в реално време.
- Ограничения за натоварване и online/offline режими.

### Седмица 8: Customer поток
- Създаване на заявка и следене на прогрес.
- История на поръчки.
- Базов feedback/rating.

### Седмица 9: Качество и сигурност
- E2E тестове на критичните сценарии.
- RLS/security преглед.
- Наблюдаемост, error tracking, alerting.

### Седмица 10: Production и launch
- Финални проверки, rollback план, smoke тестове.
- Production deployment (Vercel + Supabase).
- Soft launch с ограничена зона и KPI мониторинг.

---

## 11) Критерии за MVP готовност

- Потребителят влиза с телефон и OTP без custom auth логика.
- Диспечерът създава/назначава поръчка за под 1 минута.
- Шофьорът получава известие през Viber, а при нужда SMS fallback.
- Клиентът вижда live статус и ETA.
- Всички ключови действия имат проследим audit trail.

---

## 12) Env променливи

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM=

VIBER_BOT_TOKEN=
VIBER_SENDER_NAME=

GOOGLE_MAPS_API_KEY=
GOOGLE_MAPS_SERVER_KEY=
```

---

## 13) Рискове и мерки

- **OTP deliverability риск:** fallback доставчик и monitoring.
- **Висок разход за SMS:** Viber-first стратегия за транзакционни съобщения.
- **Квоти на Google Maps:** кеширане + rate limiting.
- **Неправилни права за достъп:** задължителни RLS тестове преди production.

---

## 14) Следващи стъпки (оперативно)

1. Потвърди env ключовете за Supabase/Twilio/Viber/Maps.
2. Изпълни migration-ите в Supabase.
3. Пусни локално проекта от root и валидирай OTP flow.
4. Активирай първите 3 API потока: auth, create order, assign.
5. Пусни интеграционни тестове за Viber-first fallback логиката.

---

**Last Updated:** May 7, 2026  
**Версия:** v2 (изцяло синхронизирана със Supabase + Next.js + Vercel)
# 🚀 ROAD DISPATCH PLATFORM — Полен развојен план

**Дата:** 7 май 2026  
**Основа:** Принципи од Road Assistance APK, реимплементирано со нови технологии  
**Статус:** Готово за развој

---

## 📑 Содржина

1. [Архитектура](#архитектура)
2. [Структура на проекто](#структура-на-проекто)
3. [Backend/API — Next.js Route Handlers + Supabase](#backendapi--nextjs-route-handlers--supabase)
4. [Frontend — Next.js (App Router)](#frontend--nextjs-app-router)
5. [Мобилно — React Native](#мобилно--react-native)
6. [Database Schema](#database-schema)
7. [План за имплементација](#план-за-имплементација)

---

## 🏗️ АРХИТЕКТУРА

```
┌─────────────────────────────────────────────────────────────┐
│                   ROAD DISPATCH PLATFORM                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  FRONTEND (Next.js App Router + Tailwind)                     │
│  ├─ Client Portal (поръчки)                                   │
│  ├─ Live Map (tracking)                                       │
│  └─ Admin Dashboard (управление)                              │
│                                                               │
│  MOBILE (React Native Expo)                                   │
│  ├─ Driver App (приемане/отказ)                              │
│  ├─ GPS Service (background location)                         │
│  └─ Push Notifications                                        │
│                                                               │
│  BACKEND/API (Next.js Route Handlers + Serverless)            │
│  ├─ /api/auth (Supabase phone OTP)                            │
│  ├─ /api/orders, /api/dispatch                                │
│  ├─ /api/notifications (Viber first, SMS fallback)            │
│  └─ /api/geo (Google Maps server calls)                       │
│                                                               │
│  DATABASE + AUTH (Supabase/Postgres + RLS)                    │
│  ├─ Users (customers, drivers)                                │
│  ├─ Orders (full lifecycle)                                   │
│  ├─ Locations (GPS history)                                   │
│  └─ Analytics (reports)                                       │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Ключни принципи од оригиналната система

- **Real-time dispatch** со Socket.IO
- **Geo-spatial queries** (намиране на најблиско)
- **Supabase Auth + phone OTP (Twilio)** автентикација
- **GPS tracking** со 3-5 сек интервал
- **Push notifications** за нови orders
- **Foreground services** за фоново GPS (мобилно)
- **Order status flow**: 1=free, 2=accepted, 3=done, 5=canceled
- **Live tracking** за клиент
- **Multi-driver sequencing** - 60 сек timeout по шофьор
- **Automatic failover** при отказ

### Технологии (РАЗЛИЧНИ од оригиналите)

| Слој | Оригинално | Ново |
|------|-----------|------|
| Frontend | jQuery + Bootstrap + Leaflet | Next.js + Tailwind + Google Maps |
| Backend | Java | Next.js Route Handlers (Serverless) |
| Mobile | Android native | React Native Expo |
| Database | Hawk (local) | Supabase Postgres + RLS |
| Real-time | Socket.IO | Socket.IO (собствена имплем.) |
| Auth | Custom JWT | Supabase Auth + Twilio OTP |
| Maps | Leaflet | Google Maps SDK |

---

## 📁 СТРУКТУРА НА ПРОЕКТО

```
road-dispatch/
├── apps/
│   └── web/                    # Next.js app (frontend + API route handlers)
│       ├── src/
│       │   ├── app/
│       │   │   ├── (customer)/
│       │   │   ├── (driver)/
│       │   │   ├── (dispatcher)/
│       │   │   └── api/        # /api/auth, /api/orders, /api/dispatch...
│       │   ├── lib/
│       │   │   ├── supabase/
│       │   │   ├── maps/
│       │   │   └── notifications/
│       │   └── middleware.ts
│       ├── package.json
│       └── next.config.mjs
│
├── supabase/
│   ├── migrations/
│   ├── seeds/
│   └── config.toml
│
├── mobile/                     # React Native Expo
│   ├── src/
│   │   ├── screens/           # UI screens
│   │   │   ├── DriverHomeScreen.jsx
│   │   │   ├── OrderDetailScreen.jsx
│   │   │   └── ProfileScreen.jsx
│   │   ├── services/          # GPS, notifications
│   │   │   ├── locationService.js
│   │   │   └── notificationService.js
│   │   ├── context/           # Global state
│   │   │   ├── SocketContext.jsx
│   │   │   └── AuthContext.jsx
│   │   ├── components/        # Reusable UI
│   │   │   └── OrderNotification.jsx
│   │   └── App.jsx
│   ├── app.json               # Expo config
│   ├── eas.json               # Expo Application Services
│   ├── package.json
│   └── README.md
│
├── docs/                       # Documentation
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── SETUP.md
│   └── DEPLOYMENT.md
│
└── .gitignore

```

---

## 🔧 BACKEND/API — Next.js Route Handlers + Supabase

> **ВАЖНО (корекция на плана):** Всички legacy примери по-долу за Express/JWT се третират само като исторически референс.  
> Официалната имплементация за този проект е:
> - `Supabase Auth` (phone OTP чрез Twilio), без custom JWT middleware
> - `Next.js API Route Handlers` вместо отделен Express сървър
> - `Viber-first` нотификации със `SMS fallback`

### 1. `backend/src/index.js` — Entry Point

```javascript
import express from 'express';
import http from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

import orderRoutes from './api/orders.js';
import authRoutes from './api/auth.js';
import driverRoutes from './api/drivers.js';
import adminRoutes from './api/admin.js';

import { initializeOrderDispatcher } from './services/dispatcher.js';
import { handleDriverSocket } from './sockets/driverSocket.js';
import { handleClientSocket } from './sockets/clientSocket.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIO(server, {
  cors: { origin: process.env.FRONTEND_URL, credentials: true }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/drivers', driverRoutes);
app.use('/api/v1/admin', adminRoutes);

// Socket.IO JWT middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    socket.userType = decoded.type; // 'driver' или 'client'
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected`);
  
  if (socket.userType === 'driver') {
    handleDriverSocket(socket, io);
  } else if (socket.userType === 'client') {
    handleClientSocket(socket, io);
  }
});

// Initialize order dispatcher (matching original logic)
initializeOrderDispatcher(io);

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Socket.IO ready for connections`);
});

export { io };
```

### 2. `backend/src/services/dispatcher.js` — Order Routing Logic

**ПРИНЦИП:** Намери 5-те најблиски шофьори и ги обърни последователно со 60-сек timeout

```javascript
import { PrismaClient } from '@prisma/client';
import { calculateDistance } from '../utils/geo.js';

const prisma = new PrismaClient();

/**
 * Главна диспетчерска логика
 * Слушаме на нови поръчки и ги обработваме автоматски
 */
export async function initializeOrderDispatcher(io) {
  console.log('Order Dispatcher initialized');
  
  // За production: користи database triggers или job queue
  // Сега: слушаме чрез polling
  setInterval(async () => {
    const pendingOrders = await prisma.order.findMany({
      where: { status: 'ACTIVE', driverId: null }
    });

    for (const order of pendingOrders) {
      const hasUnprocessedOffer = await prisma.orderOffer.findFirst({
        where: {
          orderId: order.id,
          acceptedAt: null,
          rejectedAt: null,
          expiresAt: { gt: new Date() }
        }
      });

      if (!hasUnprocessedOffer) {
        await routeOrderToNearestDrivers(order, io);
      }
    }
  }, 5000); // Проверка всеки 5 сек
}

/**
 * Главна функција за рутирање
 */
async function routeOrderToNearestDrivers(order, io) {
  try {
    // 1. Намери 5-те најблиски активни шофьори
    const nearbyDrivers = await findNearestDrivers(
      order.clientLat,
      order.clientLng,
      5,
      order.vehicleType
    );

    if (nearbyDrivers.length === 0) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'NO_DRIVERS' }
      });
      return;
    }

    // 2. Почни со понуда
    await initiateOfferSequence(order, nearbyDrivers, io);
  } catch (error) {
    console.error('Dispatcher error:', error);
  }
}

/**
 * Геолокачиона заявка: Намери најблиски шофьори
 * ПРИНЦИП: Користи PostGIS за точност
 */
async function findNearestDrivers(lat, lng, limit, vehicleType) {
  const drivers = await prisma.$queryRaw`
    SELECT 
      d.id,
      d."userId",
      d.lat,
      d.lng,
      d."vehicleType",
      (
        6371 * 2 * ASIN(SQRT(
          POWER(SIN(RADIANS(${lat} - d.lat) / 2), 2) +
          COS(RADIANS(d.lat)) * COS(RADIANS(${lat})) *
          POWER(SIN(RADIANS(${lng} - d.lng) / 2), 2)
        ))
      ) as distance_km
    FROM "Driver" d
    WHERE d.status = 'ACTIVE'
      AND d."vehicleType" = ${vehicleType}
    ORDER BY distance_km ASC
    LIMIT ${limit}
  `;
  return drivers;
}

/**
 * Понуди по редослед со 60-сек timeout по шофьор
 */
async function initiateOfferSequence(order, drivers, io) {
  let currentDriverIndex = 0;

  const offerToNextDriver = async () => {
    if (currentDriverIndex >= drivers.length) {
      // Сите шофьори отказаа
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'REJECTED_BY_ALL' }
      });
      console.log(`Order ${order.id}: No drivers accepted`);
      return;
    }

    const driver = drivers[currentDriverIndex];

    // Запамти offer
    const offer = await prisma.orderOffer.create({
      data: {
        orderId: order.id,
        driverId: driver.userId,
        offeredAt: new Date(),
        expiresAt: new Date(Date.now() + 60000) // 60 сек
      }
    });

    // Изпрати push нотификација
    io.to(`driver_${driver.userId}`).emit('new_order', {
      orderId: order.id,
      clientAddress: order.clientAddress,
      clientPhone: order.clientPhone,
      description: order.description,
      distance: driver.distance_km.toFixed(1),
      expiresIn: 60
    });

    console.log(`Offered order ${order.id} to driver ${driver.userId} (${driver.distance_km.toFixed(1)} km)`);

    // Таймер за пренасочување кон следниот шофьор
    setTimeout(async () => {
      const updatedOffer = await prisma.orderOffer.findUnique({
        where: { id: offer.id }
      });

      if (updatedOffer && !updatedOffer.acceptedAt && !updatedOffer.rejectedAt) {
        console.log(`Driver ${driver.userId} didn't respond. Moving to next.`);
        currentDriverIndex++;
        await offerToNextDriver();
      }
    }, 60000);
  };

  // Почни со прв шофьор
  await offerToNextDriver();
}

export { initializeOrderDispatcher };
```

### 3. `backend/src/api/orders.js` — REST API за поръчки

```javascript
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { validateOTP, sendOTP } from '../services/otp.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * POST /api/v1/orders
 * Клиент: Создај нова поръчка
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { clientAddress, clientPhone, description, vehicleType, lat, lng } = req.body;

    // Валидација
    if (!clientAddress || !clientPhone || !lat || !lng) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Создај поръчка со статус PENDING
    const order = await prisma.order.create({
      data: {
        clientId: req.user.id,
        clientAddress,
        clientPhone,
        description,
        vehicleType: vehicleType || 'CAR',
        clientLat: lat,
        clientLng: lng,
        status: 'PENDING',
        createdAt: new Date()
      }
    });

    // Изпрати OTP верификација
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    await sendOTP(clientPhone, otpCode);

    // Сохрани OTP привремено (во Redis или DB)
    // За сега: користи in-memory (не за production!)
    global.otpStore = global.otpStore || {};
    global.otpStore[order.id] = { code: otpCode, phone: clientPhone, expiresAt: Date.now() + 600000 };

    res.json({
      success: true,
      orderId: order.id,
      message: 'Order created. OTP sent to your phone.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/v1/orders/:id/verify-otp
 * Верифицирај OTP и активирај поръчката
 */
router.post('/:id/verify-otp', authenticate, async (req, res) => {
  try {
    const { otpCode } = req.body;
    const { id } = req.params;

    const order = await prisma.order.findUnique({ where: { id } });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Проверка на OTP
    const storedOtp = global.otpStore?.[id];
    if (!storedOtp || storedOtp.code !== otpCode || storedOtp.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Очисти OTP и активирај поръчката
    delete global.otpStore[id];
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status: 'ACTIVE' }
    });

    res.json({ success: true, order: updatedOrder });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/v1/orders/:id
 * Преглед на поръчка со историја на локации
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        driver: { 
          select: { userId: true, vehicleType: true }
        },
        locations: { 
          orderBy: { createdAt: 'desc' }, 
          take: 100
        },
        offers: {
          select: { id: true, driverId: true, acceptedAt: true, rejectedAt: true }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Провера на пристап (само клиент или водач)
    if (order.clientId !== req.user.id && order.driverId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/v1/orders
 * Листа на поръчки за клиентот
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { clientId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        driver: { select: { userId: true, vehicleType: true } }
      }
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
```

### 4. `backend/src/sockets/driverSocket.js` — Socket.IO за шофьорите

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function handleDriverSocket(socket, io) {
  console.log(`Driver ${socket.userId} connected via Socket.IO`);

  // Шофьорот е active/online
  socket.on('driver_available', async (data) => {
    try {
      await prisma.driver.update({
        where: { userId: socket.userId },
        data: { 
          status: 'ACTIVE', 
          lat: data.lat, 
          lng: data.lng 
        }
      });

      socket.join(`driver_${socket.userId}`);
      console.log(`Driver ${socket.userId} is now ACTIVE`);
    } catch (error) {
      console.error('driver_available error:', error);
    }
  });

  // GPS актуализација од шофьорот
  socket.on('location_update', async (data) => {
    try {
      const { lat, lng, bearing, orderId } = data;

      // Ако има активна поръчка, запамти локацијата
      if (orderId) {
        await prisma.location.create({
          data: {
            driverId: socket.userId,
            orderId,
            lat,
            lng,
            bearing: bearing || 0,
            accuracy: data.accuracy || null,
            createdAt: new Date()
          }
        });

        // Емитирај live tracking до клиентот
        io.to(`client_order_${orderId}`).emit('driver_location_update', {
          lat,
          lng,
          bearing,
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('location_update error:', error);
    }
  });

  // Шофьорот приима поръчка
  socket.on('accept_order', async (data) => {
    try {
      const { orderId } = data;

      // Проверка: дали е активна поръчка
      const order = await prisma.order.findUnique({
        where: { id: orderId }
      });

      if (!order || order.status !== 'ACTIVE') {
        socket.emit('error', { message: 'Order not available' });
        return;
      }

      // Обнови поръчката
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          driverId: socket.userId,
          status: 'ACCEPTED',
          acceptedAt: new Date()
        }
      });

      // Обнови offer статус
      await prisma.orderOffer.updateMany({
        where: {
          orderId,
          driverId: socket.userId
        },
        data: {
          acceptedAt: new Date()
        }
      });

      // Откажи сите други оферти
      await prisma.orderOffer.updateMany({
        where: {
          orderId,
          driverId: { not: socket.userId }
        },
        data: {
          rejectedAt: new Date(),
          rejectionReason: 'ACCEPTED_BY_ANOTHER'
        }
      });

      // Уведоми клиентот
      io.to(`client_order_${orderId}`).emit('order_accepted', {
        driverId: socket.userId,
        timestamp: Date.now()
      });

      socket.emit('success', { message: 'Order accepted' });
      console.log(`Driver ${socket.userId} accepted order ${orderId}`);
    } catch (error) {
      console.error('accept_order error:', error);
      socket.emit('error', { message: 'Failed to accept order' });
    }
  });

  // Шофьорот отказува поръчка
  socket.on('reject_order', async (data) => {
    try {
      const { orderId } = data;

      // Обнови offer статус
      await prisma.orderOffer.updateMany({
        where: {
          orderId,
          driverId: socket.userId
        },
        data: {
          rejectedAt: new Date(),
          rejectionReason: 'DRIVER_DECLINED'
        }
      });

      socket.emit('success', { message: 'Order rejected' });
      console.log(`Driver ${socket.userId} rejected order ${orderId}`);
    } catch (error) {
      console.error('reject_order error:', error);
    }
  });

  // Шофьорот завршува поръчка
  socket.on('complete_order', async (data) => {
    try {
      const { orderId, finalLat, finalLng, notes } = data;

      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date()
        }
      });

      // Уведоми клиентот
      io.to(`client_order_${orderId}`).emit('order_completed', {
        status: 'COMPLETED',
        completedAt: new Date()
      });

      socket.emit('success', { message: 'Order completed' });
      console.log(`Order ${orderId} completed by driver ${socket.userId}`);
    } catch (error) {
      console.error('complete_order error:', error);
    }
  });

  // Шофьорот е offline
  socket.on('disconnect', async () => {
    try {
      await prisma.driver.update({
        where: { userId: socket.userId },
        data: { status: 'OFFLINE' }
      });
      console.log(`Driver ${socket.userId} disconnected`);
    } catch (error) {
      console.error('disconnect error:', error);
    }
  });
}
```

### 5. `src/middleware.ts` — Supabase Session Middleware

```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        }
      }
    }
  );

  await supabase.auth.getUser();
  return response;
}
```

### 6. `.env.example`

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Twilio (OTP + SMS fallback)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM=

# Viber (primary notifications)
VIBER_BOT_TOKEN=
VIBER_SENDER_NAME=

# Google Maps
GOOGLE_MAPS_API_KEY=
GOOGLE_MAPS_SERVER_KEY=
```

---

## 💻 FRONTEND — Next.js (App Router)

### 1. `frontend/src/pages/OrderForm.jsx` — Форма за поръчка

```jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import GoogleMapComponent from '../components/GoogleMapComponent';
import OTPModal from '../components/OTPModal';

export default function OrderForm() {
  const { user } = useAuth();
  const { post } = useApi();
  const [formData, setFormData] = useState({
    address: '',
    description: '',
    phone: user?.phone || '',
    vehicleType: 'CAR',
    lat: null,
    lng: null
  });

  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [error, setError] = useState('');

  const handleMapClick = (lat, lng) => {
    setFormData(prev => ({ ...prev, lat, lng }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.lat || !formData.lng) {
        setError('Please select location on map');
        setLoading(false);
        return;
      }

      const response = await post('/orders', formData);
      setOrderId(response.orderId);
      setShowOTPModal(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-screen bg-gray-50">
      {/* Форма */}
      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6 text-gray-900">Намери пътна помощ</h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Телефон */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Телефон</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-yellow-500"
              required
            />
          </div>

          {/* Адрес */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Адрес</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-yellow-500"
              placeholder="Кликни на картата или въведи адрес"
              required
            />
            {formData.lat && formData.lng && (
              <p className="text-xs text-gray-500 mt-1">
                Маркирано: {formData.lat.toFixed(4)}, {formData.lng.toFixed(4)}
              </p>
            )}
          </div>

          {/* Тип превоз */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Тип превоз</label>
            <div className="flex gap-4">
              {['CAR', 'TRUCK'].map(type => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={type}
                    checked={formData.vehicleType === type}
                    onChange={(e) => setFormData(prev => ({ ...prev, vehicleType: e.target.value }))}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">
                    {type === 'CAR' ? '🚗 Лек автомобил' : '🚚 Камион'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Описание */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Описание на проблема</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full border border-gray-300 rounded px-4 py-2 h-24 focus:outline-none focus:border-yellow-500"
              placeholder="Описвай проблема..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition"
          >
            {loading ? '⏳ Обработка...' : '🔍 Потърси помощ'}
          </button>
        </form>
      </div>

      {/* Карта */}
      <div className="hidden lg:block">
        <GoogleMapComponent
          onLocationSelect={handleMapClick}
          markerLat={formData.lat}
          markerLng={formData.lng}
        />
      </div>

      {/* OTP Modal */}
      {showOTPModal && (
        <OTPModal
          orderId={orderId}
          phone={formData.phone}
          onClose={() => setShowOTPModal(false)}
        />
      )}
    </div>
  );
}
```

### 2. `frontend/src/components/GoogleMapComponent.jsx` — Google Maps

```jsx
import { useEffect, useRef } from 'react';

export default function GoogleMapComponent({ onLocationSelect, markerLat, markerLng, driverMarker }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);
  const driverMarkerInstance = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: 42.6977, lng: 23.3219 }, // София
      zoom: 13,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#ffffff' }] }
      ]
    });

    mapInstance.current = map;

    // Click listener за маркирање
    if (onLocationSelect) {
      map.addListener('click', (event) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        onLocationSelect(lat, lng);

        // Преместимаркер
        if (markerInstance.current) {
          markerInstance.current.setMap(null);
        }

        markerInstance.current = new window.google.maps.Marker({
          position: { lat, lng },
          map,
          title: 'Место на поръчката',
          icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
        });
      });
    }
  }, [onLocationSelect]);

  // Ажурирај маркер кога се променат координатите
  useEffect(() => {
    if (!mapInstance.current || !markerLat || !markerLng) return;

    if (markerInstance.current) {
      markerInstance.current.setPosition({ lat: markerLat, lng: markerLng });
    }
  }, [markerLat, markerLng]);

  // Прикажи водачев маркер
  useEffect(() => {
    if (!mapInstance.current || !driverMarker) return;

    if (driverMarkerInstance.current) {
      driverMarkerInstance.current.setPosition({
        lat: driverMarker.lat,
        lng: driverMarker.lng
      });
    } else {
      driverMarkerInstance.current = new window.google.maps.Marker({
        position: { lat: driverMarker.lat, lng: driverMarker.lng },
        map: mapInstance.current,
        title: 'Водач',
        icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
      });
    }
  }, [driverMarker]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-lg shadow-lg"
      style={{ minHeight: '400px' }}
    />
  );
}
```

### 3. `frontend/src/components/OTPModal.jsx` — OTP верификација

```jsx
import { useState } from 'react';
import { useApi } from '../hooks/useApi';

export default function OTPModal({ orderId, phone, onClose }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { post } = useApi();

  const handleVerify = async () => {
    setLoading(true);
    setError('');

    try {
      await post(`/orders/${orderId}/verify-otp`, { otpCode: otp });
      alert('✅ Поръчката е активирана! Чакай шофьор...');
      onClose();
    } catch (err) {
      setError('❌ Неправилен OTP код');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg max-w-sm w-full mx-4 shadow-xl">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">Верифицирай номера</h2>
        <p className="text-gray-600 mb-6">Проверихме OTP код на номер <strong>{phone}</strong></p>

        <input
          type="text"
          maxLength="6"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          placeholder="Въведи 6-цифрен код"
          className="w-full border-2 border-gray-300 rounded px-4 py-3 text-center text-2xl font-mono mb-4 focus:outline-none focus:border-yellow-500"
          autoFocus
        />

        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}

        <button
          onClick={handleVerify}
          disabled={loading || otp.length !== 6}
          className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition"
        >
          {loading ? '⏳ Проверка...' : '✓ Верифицирай'}
        </button>

        <button
          onClick={onClose}
          className="w-full mt-2 text-gray-600 hover:text-gray-900"
        >
          Откажи
        </button>
      </div>
    </div>
  );
}
```

### 4. `frontend/src/pages/LiveTracking.jsx` — Live Tracking

```jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';
import GoogleMapComponent from '../components/GoogleMapComponent';

export default function LiveTracking() {
  const { orderId } = useParams();
  const socket = useSocket();
  const [driverLocation, setDriverLocation] = useState(null);
  const [orderStatus, setOrderStatus] = useState('PENDING');
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    if (!socket) return;

    // Слушаем за актуализации на позиција
    socket.on('driver_location_update', (data) => {
      setDriverLocation(data);
    });

    socket.on('order_accepted', (data) => {
      setOrderStatus('ACCEPTED');
      setOrderDetails(data);
    });

    socket.on('order_completed', () => {
      setOrderStatus('COMPLETED');
    });

    return () => {
      socket.off('driver_location_update');
      socket.off('order_accepted');
      socket.off('order_completed');
    };
  }, [socket]);

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-4 shadow-md">
        <h1 className="text-2xl font-bold">Поръчка #{orderId}</h1>
        <div className="mt-2 flex justify-between">
          <span className="text-sm">
            Статус: <strong>{orderStatus}</strong>
          </span>
          {orderDetails && (
            <span className="text-sm">
              Водач: <strong>{orderDetails.driverName}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Карта със live tracking */}
      <div className="flex-1">
        <GoogleMapComponent
          driverMarker={driverLocation}
        />
      </div>

      {/* Info Footer */}
      {orderStatus === 'COMPLETED' && (
        <div className="bg-green-100 border-t-4 border-green-500 text-green-700 p-4">
          ✅ Поръчката е завршена!
        </div>
      )}
    </div>
  );
}
```

### 5. `frontend/src/hooks/useApi.js` — API хук

```javascript
import { useAuth } from '../context/AuthContext';

export function useApi() {
  const { token } = useAuth();
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

  const request = async (method, endpoint, data = null) => {
    const url = `${baseURL}${endpoint}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  };

  return {
    get: (endpoint) => request('GET', endpoint),
    post: (endpoint, data) => request('POST', endpoint, data),
    put: (endpoint, data) => request('PUT', endpoint, data),
    delete: (endpoint) => request('DELETE', endpoint)
  };
}
```

### 6. `frontend/src/hooks/useSocket.js` — Socket хук

```javascript
import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';

export function useSocket() {
  const { token, user } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token || !user) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socketRef.current = socket;

    return () => socket.close();
  }, [token, user]);

  return socketRef.current;
}
```

### 7. `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
```

### 8. `frontend/tailwind.config.js`

```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        yellow: {
          500: '#FFD428',
          600: '#FFC700'
        }
      }
    }
  },
  plugins: []
}
```

---

## 📱 МОБИЛНО — React Native Expo

### 1. `mobile/src/screens/DriverHomeScreen.jsx` — Почетна за шофьор

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, Alert, SafeAreaView } from 'react-native';
import { useSocket } from '../context/SocketContext';
import { useLocation } from '../services/locationService';
import OrderNotification from '../components/OrderNotification';

export default function DriverHomeScreen() {
  const socket = useSocket();
  const { startTracking, stopTracking, currentLocation } = useLocation();
  const [isAvailable, setIsAvailable] = useState(false);
  const [newOrder, setNewOrder] = useState(null);
  const [orderTimer, setOrderTimer] = useState(60);

  useEffect(() => {
    if (isAvailable) {
      startTracking(); // Почни GPS tracking

      // Уведоми сервера
      socket?.emit('driver_available', {
        lat: currentLocation?.latitude || 42.6977,
        lng: currentLocation?.longitude || 23.3219
      });
    } else {
      stopTracking();
    }
  }, [isAvailable]);

  // Слушаем за нови заявки
  useEffect(() => {
    if (!socket) return;

    socket.on('new_order', (orderData) => {
      setNewOrder(orderData);
      setOrderTimer(60);
      Alert.alert('🆕 Нова поръчка!', orderData.clientAddress);
    });

    return () => socket.off('new_order');
  }, [socket]);

  // Таймер за отказ (60 сек)
  useEffect(() => {
    if (!newOrder) return;

    const interval = setInterval(() => {
      setOrderTimer(prev => {
        if (prev <= 1) {
          // Автоматски отказ
          socket?.emit('reject_order', { orderId: newOrder.orderId });
          setNewOrder(null);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [newOrder, socket]);

  // GPS актуализација
  useEffect(() => {
    if (!isAvailable || !currentLocation) return;

    const interval = setInterval(() => {
      socket?.emit('location_update', {
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
        bearing: currentLocation.heading || 0
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isAvailable, currentLocation, socket]);

  const handleAcceptOrder = () => {
    socket?.emit('accept_order', { orderId: newOrder.orderId });
    setNewOrder(null);
  };

  const handleRejectOrder = () => {
    socket?.emit('reject_order', { orderId: newOrder.orderId });
    setNewOrder(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-yellow-500 px-4 py-3">
        <Text className="text-white text-xl font-bold">🚗 Диспетчерска служба</Text>
      </View>

      {/* Status Toggle */}
      <View className="p-4 border-b border-gray-300">
        <Text className="text-lg font-semibold mb-3">
          {isAvailable ? '🟢 Активен' : '🔴 Неактивен'}
        </Text>
        <Switch
          value={isAvailable}
          onValueChange={setIsAvailable}
          trackColor={{ false: '#767577', true: '#FFD428' }}
        />
      </View>

      {/* Location Stats */}
      <View className="p-4">
        <Text className="text-gray-600 text-sm">Текущи координати:</Text>
        <Text className="text-lg font-mono">
          {currentLocation?.latitude?.toFixed(4)}, {currentLocation?.longitude?.toFixed(4)}
        </Text>
      </View>

      {/* Order Notification */}
      {newOrder && (
        <OrderNotification
          order={newOrder}
          remainingTime={orderTimer}
          onAccept={handleAcceptOrder}
          onReject={handleRejectOrder}
        />
      )}

      {/* Empty State */}
      {!newOrder && isAvailable && (
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-500 text-lg">Чекај нови поръчки...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
```

### 2. `mobile/src/services/locationService.js` — GPS на фон

```javascript
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { useState, useEffect } from 'react';

const LOCATION_TASK_NAME = 'background-location-task';

// Дефинирај фона задача
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Background location error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    console.log('Background location update:', locations[0]);
  }
});

export function useLocation() {
  const [currentLocation, setCurrentLocation] = useState(null);

  const startTracking = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }

      // Почни фоново GPS
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Всеки 5 сек
        distanceInterval: 10, // или при 10м промена
        showsBackgroundLocationIndicator: true
      });

      // Земи текуална позиција
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });
      setCurrentLocation(location.coords);
    } catch (error) {
      console.error('startTracking error:', error);
    }
  };

  const stopTracking = async () => {
    try {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    } catch (error) {
      console.error('stopTracking error:', error);
    }
  };

  return { startTracking, stopTracking, currentLocation };
}
```

### 3. `mobile/src/components/OrderNotification.jsx` — Нотификација

```javascript
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';

export default function OrderNotification({
  order,
  remainingTime,
  onAccept,
  onReject
}) {
  return (
    <View className="bg-yellow-100 border-l-4 border-yellow-500 p-4 mx-2 mt-4 rounded">
      <Text className="text-lg font-bold text-yellow-900 mb-2">📍 {order.clientAddress}</Text>
      <Text className="text-gray-700 mb-1">📱 {order.clientPhone}</Text>
      <Text className="text-gray-700 mb-1">📏 {order.distance} км далеку</Text>
      <Text className="text-red-600 font-bold mb-3">⏱️ {remainingTime} сек</Text>

      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={onAccept}
          className="flex-1 bg-green-500 rounded py-2 items-center"
        >
          <Text className="text-white font-bold">✓ Приемам</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onReject}
          className="flex-1 bg-red-500 rounded py-2 items-center"
        >
          <Text className="text-white font-bold">✕ Отказвам</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

### 4. `mobile/app.json` — Expo конфигурација

```json
{
  "expo": {
    "name": "RoadDispatch",
    "slug": "road-dispatch",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow $(PRODUCT_NAME) to use your location."
        }
      ],
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#FFD428"
        }
      ]
    ],
    "ios": {
      "supportsTabletMode": true,
      "bundleIdentifier": "com.roaddispatch.app"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFD428"
      },
      "package": "com.roaddispatch.app"
    }
  }
}
```

---

## 🗄️ DATABASE SCHEMA

### `backend/prisma/schema.prisma`

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Потребител (клиент или шофьор)
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  phone     String
  password  String   // Хеширано!
  name      String
  avatar    String?
  type      String   @default("client") // "client" или "driver"
  
  // Релации
  driver    Driver?
  orders    Order[]
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Шофьор
model Driver {
  id          String   @id @default(cuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // GPS
  lat         Float?
  lng         Float?
  status      String   @default("OFFLINE") // "OFFLINE", "ACTIVE", "IN_PROGRESS"
  
  // Возилото
  vehicleType String   // "CAR" или "TRUCK"
  vehicleName String?
  licensePlate String?
  
  // Релации
  locations   Location[]
  orders      Order[]
  offers      OrderOffer[]
  
  // Метрики
  rating      Float    @default(5.0)
  totalOrders Int      @default(0)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// Поръчка
model Order {
  id            String   @id @default(cuid())
  
  // Клиент
  clientId      String
  client        User     @relation(fields: [clientId], references: [id], onDelete: Cascade)
  clientAddress String
  clientPhone   String
  clientLat     Float
  clientLng     Float
  description   String?
  vehicleType   String   // "CAR" или "TRUCK"
  
  // Шофьор
  driverId      String?
  driver        Driver?  @relation(fields: [driverId], references: [id], onDelete: SetNull)
  
  // Статус
  status        String   @default("PENDING")
  // PENDING -> ACTIVE -> ACCEPTED -> IN_PROGRESS -> COMPLETED
  // или: REJECTED_BY_ALL, NO_DRIVERS, CANCELED
  
  // Временски печати
  acceptedAt    DateTime?
  completedAt   DateTime?
  canceledAt    DateTime?
  
  // Плаќање
  finalAmount   Float?
  
  // Релации
  offers        OrderOffer[]
  locations     Location[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// Оферта (за поединечни шофьори)
model OrderOffer {
  id            String   @id @default(cuid())
  
  orderId       String
  order         Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  driverId      String
  driver        Driver   @relation(fields: [driverId], references: [id], onDelete: Cascade)
  
  offeredAt     DateTime @default(now())
  expiresAt     DateTime
  
  acceptedAt    DateTime?
  rejectedAt    DateTime?
  rejectionReason String?
  
  @@unique([orderId, driverId])
  @@index([orderId])
  @@index([driverId])
}

// Локација (GPS историја)
model Location {
  id        String   @id @default(cuid())
  
  driverId  String
  driver    Driver   @relation(fields: [driverId], references: [id], onDelete: Cascade)
  
  orderId   String
  order     Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  lat       Float
  lng       Float
  bearing   Float?
  accuracy  Float?
  
  createdAt DateTime @default(now())
  
  @@index([orderId])
  @@index([driverId])
  @@index([createdAt])
}

// Системска конфигурација
model SystemConfig {
  id          String   @id @default(cuid())
  carTaxFee   Float    @default(1.0)    // EUR
  truckTaxFee Float    @default(2.0)    // EUR
  maxWaitTime Int      @default(60)     // сек
  
  updatedAt   DateTime @updatedAt
}
```

---

## 📋 ПЛАН ЗА ИМПЛЕМЕНТАЦИЈА

### Временска скала: 8-12 седмици

```
┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 1-2: Supabase + Auth foundation                          │
├─────────────────────────────────────────────────────────────────┤
│ ✓ Supabase project setup + среди                                 │
│ ✓ Core schema + migrations + RLS                                 │
│ ✓ Supabase Auth (phone OTP via Twilio)                           │
│ ✓ Session middleware (Next.js + Supabase)                        │
│ ✓ Next.js API base (/api/auth, /api/orders)                      │
│ ✓ Environment variables и конфигурација                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 3-4: Dispatcher логика                                  │
├─────────────────────────────────────────────────────────────────┤
│ ✓ Order creation endpoint (/api/v1/orders POST)                  │
│ ✓ Geo-spatial queries (SELECT nearest drivers)                   │
│ ✓ Order routing algorithm (5-дриджер sequencing)                │
│ ✓ Driver push notifications (Socket.IO emit)                     │
│ ✓ 60-сек timeout + failover механизам                            │
│ ✓ Order status transitions                                       │
│ ✓ OTP верификација (Twilio integration)                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 5-6: Next.js UI + Dispatcher                            │
├─────────────────────────────────────────────────────────────────┤
│ ✓ Next.js setup + Tailwind CSS                                   │
│ ✓ Order form (адрес, описание, тип превоз)                      │
│ ✓ Google Maps интеграција                                         │
│ ✓ OTP верификација модал                                         │
│ ✓ Live trackingページ                                             │
│ ✓ Admin dashboard (основна)                                      │
│ ✓ API интеграция (Route Handlers + fetch)                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 7-8: Мобилно приложение                                │
├─────────────────────────────────────────────────────────────────┤
│ ✓ React Native Expo setup                                        │
│ ✓ Driver home screen                                             │
│ ✓ Background GPS service                                         │
│ ✓ Order acceptance/rejection UI                                  │
│ ✓ Live location tracking                                         │
│ ✓ Push notifications (Firebase)                                  │
│ ✓ Socket.IO на мобилно                                           │
│ ✓ App permissions (FINE_LOCATION итн)                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 9-10: Интеграции и оптимизација                         │
├─────────────────────────────────────────────────────────────────┤
│ ✓ Viber notifications (primary)                                  │
│ ✓ Twilio SMS OTP + fallback SMS                                  │
│ ✓ Google Maps Platform (geocoding, routes)                       │
│ ✓ Firebase Cloud Messaging (мобилно push)                        │
│ ✓ Payment gateway (Stripe за таксе)                              │
│ ✓ Rate limiting + security                                       │
│ ✓ Error handling и logging                                       │
│ ✓ Performance optimization                                       │
│ ✓ Testing (unit + integration)                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  СЕДМИЦА 11-12: Production                                       │
├─────────────────────────────────────────────────────────────────┤
│ ✓ Deployment (Next.js + API on Vercel)                           │
│ ✓ Supabase production hardening                                  │
│ ✓ Database backup и monitoring                                   │
│ ✓ Mobile: TestFlight (iOS) / Google Play (Android)               │
│ ✓ Analytics dashboard                                            │
│ ✓ Documentation + user guides                                    │
│ ✓ Team training                                                  │
│ ✓ Go-live + monitoring                                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 ДЕТАЛНИ ЗАДАЧИ ПО СЕДМИЦИ

### **СЕДМИЦА 1: Supabase + Next.js Setup**

- [ ] Инициализирай Next.js проект в root директорията
- [ ] Инсталирај зависимости:
  ```bash
  npm install next react react-dom @supabase/supabase-js @supabase/ssr
  npm install twilio
  ```
- [ ] Постави Supabase проект (dev/staging/prod)
- [ ] Дефинирај schema + RLS (migrations)
- [ ] Направи `src/app` и `src/middleware.ts`
- [ ] Подеси `.env.example` за Supabase/Twilio/Viber/Maps

### **СЕДМИЦА 2: Auth + Core API**

- [ ] Направи auth route handlers:
  - `POST /api/auth/request-otp`
  - `POST /api/auth/verify-otp`
- [ ] Ролев модел: customer, driver, dispatcher, admin
- [ ] Session/role checks през Supabase и middleware
- [ ] Тестирање на endpoints (Postman/Insomnia)

### **СЕДМИЦА 3: Order API + Dispatcher**

- [ ] `POST /api/orders` - Create order
- [ ] `POST /api/orders/:id/status` - status transition
- [ ] Geo-spatial query за найход шофьори
- [ ] Order dispatcher logic (5-driver sequencing)
- [ ] Order status transitions
- [ ] Тестирање

### **СЕДМИЦА 4: Socket.IO**

- [ ] Socket.IO сервер на same port
- [ ] Driver socket handlers
- [ ] Client socket handlers
- [ ] Real-time updates
- [ ] Disconnect/reconnect handling

### **СЕДМИЦИ 5-6: Frontend (Next.js)**

- [ ] Create Next.js project structure
- [ ] Setup Tailwind CSS
- [ ] Components: OrderForm, OTPModal, GoogleMap
- [ ] Pages: OrderForm, LiveTracking, AdminDash
- [ ] API integration with Route Handlers
- [ ] Connect to Supabase Realtime
- [ ] Deploy to Vercel

### **Седмици 7-8: Mobile**

- [ ] Expo setup
- [ ] DriverHomeScreen
- [ ] GPS background service
- [ ] Socket.IO на мобилно
- [ ] Firebase push notifications
- [ ] TestFlight / Alpha testing

### **Седмици 9-12: Polish + Deployment**

- [ ] Bug fixes, performance
- [ ] Database backups
- [ ] Monitoring + alerting
- [ ] Documentation
- [ ] Training
- [ ] Launch!

---

## 🛠️ ТЕХНИЧКИ СТЕК

### Backend/API
- **Runtime**: Node.js 20+ (Vercel serverless runtime)
- **Framework**: Next.js Route Handlers
- **Database**: Supabase Postgres + RLS
- **Real-time**: Supabase Realtime
- **Auth**: Supabase Auth (Phone OTP)
- **Notifications**: Viber (primary) + Twilio SMS fallback
- **Hosting**: Vercel + Supabase

### Frontend
- **Framework**: Next.js 15+ (App Router)
- **Bundler**: Next.js (Turbopack/Webpack)
- **Styling**: Tailwind CSS
- **Maps**: Google Maps SDK
- **HTTP**: fetch (server/client)
- **State**: Context API или Zustand
- **Hosting**: Vercel

### Mobile
- **Framework**: React Native (Expo)
- **Location**: expo-location
- **Push**: Firebase Cloud Messaging
- **Socket**: socket.io-client
- **Build**: EAS (Expo Application Services)
- **Distribution**: TestFlight, Google Play

---

## 📊 ПРИНЦИПИ ЗА ЗАЕМНОСТ (Matching Original)

| Принцип | Оригинално | Ново |
|---------|-----------|------|
| Real-time dispatch | Socket.IO event `new order` | Socket.IO event `new_order` |
| Geo-proximity | Android Location API | expo-location + PostGIS |
| 60-sec timeout | Order dialog progress bar | setTimeout + socket.io timeout |
| Multi-driver sequence | Confirm по-близо → skip → next | OrderOffer sequencing |
| Status flow | 2=accepted, 3=done, 5=canceled | ACCEPTED, COMPLETED, REJECTED_BY_ALL |
| GPS frequency | 3000ms | 5000ms (мобилно) |
| Background tracking | Foreground service | expo-task-manager |
| Push notifications | Custom notif factory | Firebase + local push |
| Token refresh | auto-refresh при expiry | Supabase session refresh |
| Device fingerprint | device_name property | Device.modelName (Expo) |

---

## 📝 СЛЕДНИ ЧЕКОРИ

1. **Клонирај репо** или направи нова структура
2. **Инсталирај зависимости** за сè три дела
3. **Подеси `.env` files** со credentials
4. **Почни од Supabase + Next.js setup** (седмица 1-2)
5. **Фокус на dispatcher** (седмица 3-6)
6. **Интеграции**: Viber/Twilio + Maps (седмица 9-10)
7. **Deployment на Vercel + Supabase** (седмица 11-12)

---

**За прашања и уточнување**: Погледај документацијата во `/docs` папка.

**Last Updated**: May 7, 2026
