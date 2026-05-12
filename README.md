# Road Assistance Platform

Платформа за пътна помощ с бързо диспечиране, проследяване в реално време и надеждна комуникация с клиенти и шофьори.

## 📋 Общ преглед

Този проект се състои от две основни части:

- **roadappback/** - Next.js web приложение (backend + frontend)
- **avante/** - Flutter мобилно приложение за шофьори

## 🏗️ Архитектура

### Backend (roadappback/)
- **Framework**: Next.js 15 (App Router)
- **Hosting**: Vercel
- **Database & Auth**: Supabase (Postgres + Auth + RLS + Realtime)
- **Maps**: Leaflet + OpenStreetMap
- **Notifications**: Viber (основен) + Twilio SMS (резервен)
- **Geo Services**: Nominatim/Photon (geocoding) + OSRM (routing)

### Mobile App (avante/)
- **Framework**: Flutter
- **Auth**: Supabase Auth (email/password)
- **Features**: 
  - Управление на статус на шофьора (Online/Busy/Offline)
  - Приемане/отказ на поръчки
  - Фоново проследяване на локация
  - Нотификации за нови поръчки
  - Качване на снимки при завършване
  - Офлайн режим

## 📁 Структура на проекта

```
RoadAssistance.apk/
├── roadappback/              # Next.js web приложение
│   ├── src/
│   │   ├── app/             # Next.js App Router
│   │   │   ├── (customer)/  # Клиентски интерфейс
│   │   │   ├── (dispatcher)/# Диспечерски интерфейс
│   │   │   ├── driver/      # Шофьорски интерфейс
│   │   │   └── api/         # API endpoints
│   │   ├── components/      # React компоненти
│   │   └── lib/             # Helper библиотеки
│   ├── supabase/            # Supabase migrations
│   ├── docs/                # Техническа документация
│   └── package.json
├── avante/                  # Flutter мобилно приложение
│   ├── lib/
│   │   ├── models/          # Data модели
│   │   ├── screens/         # UI екрани
│   │   ├── services/        # API и бизнес логика
│   │   └── widgets/         # Reusable компоненти
│   └── pubspec.yaml
└── README.md                # Този файл
```

## 🚀 Бърз старт

### Backend (roadappback)

```bash
cd roadappback
npm install
cp .env.example .env.local
# Добавете environment variables в .env.local
npm run dev
```

Backend ще стартира на http://localhost:3000

### Mobile App (avante)

```bash
cd avante
flutter pub get
# Конфигурирайте Supabase URL и ключ в lib/services/supabase_service.dart
flutter run
```

## 📚 Документация

### Backend Документация
Вижте `roadappback/docs/` за детайлна техническа документация:
- `PRD.md` - Product Requirements
- `ARCHITECTURE.md` - Техническа архитектура
- `API.md` - API спецификация
- `DB_SCHEMA.md` - Database схема и RLS
- `SECURITY.md` - Security guide
- `DEPLOYMENT.md` - Deployment инструкции

### Mobile App Документация
Вижте `avante/README.md` за детайли за Flutter приложението.

### Deployment
Вижте `DEPLOYMENT_ARCHITECTURE.md` в root директорията за deployment стратегия.

## 🔑 Environment Variables

### Backend (.env.local)
```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_FROM=your-twilio-phone

VIBER_BOT_TOKEN=your-viber-token
VIBER_SENDER_NAME=your-sender-name
```

### Mobile App
Конфигурирайте Supabase URL и ключ в `lib/services/supabase_service.dart`

## 🛠️ Технологии

### Backend
- Next.js 15 (App Router)
- React 19
- Supabase (Auth, Database, Realtime, Storage)
- Leaflet + OpenStreetMap
- TailwindCSS
- TypeScript

### Mobile
- Flutter
- Supabase Auth
- flutter_local_notifications
- flutter_background_geolocation
- flutter_map (OpenStreetMap)

## 📊 API Endpoints

Основни API endpoints (roadappback/src/app/api/):

- **Auth**: `/api/auth/request-otp`, `/api/auth/verify-otp`
- **Orders**: `/api/orders`, `/api/orders/[id]/status`
- **Dispatch**: `/api/dispatch/suggest-driver`, `/api/dispatch/assign`
- **Driver**: `/api/driver/orders`, `/api/driver/location`, `/api/driver/earnings`, `/api/driver/vehicles`
- **Geo**: `/api/geo/geocode`, `/api/geo/eta`
- **Track**: `/api/track/[orderId]`
- **Upload**: `/api/upload`

Вижте `roadappback/docs/API.md` за пълна API документация.

## 🔄 Статус на проекта

### ✅ Реализирано
- Next.js backend с Supabase интеграция
- OTP authentication
- Order management system
- Dispatch система с driver suggestion
- Geo services (geocoding, routing)
- Driver API endpoints
- Customer request page с карта
- Dispatcher dashboard
- Flutter mobile app за шофьори
- Notification orchestrator (Viber + SMS fallback)
- File upload за снимки

### 🚧 В развитие
- Пълна интеграция на Viber notifications
- Advanced analytics
- Enhanced reporting

## 🤝 Развитие

За да започнете разработка:

1. Клонирайте репозиторито
2. Настройте Supabase проект и мигрирайте схемата
3. Конфигурирайте environment variables
4. Стартирайте backend: `cd roadappback && npm run dev`
5. Стартирайте mobile app: `cd avante && flutter run`

## 📝 License

Този проект е собственост на Road Assistance Platform.

## 📞 Контакти

За въпроси относно проекта, моля свържете се с екипа за разработка.

---

**Последна актуализация**: Май 2026
