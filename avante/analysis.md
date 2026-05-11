# Avante — Roadside Assistance Driver App

## 1. Бизнес изисквания (Business Requirements)

### Цел
Мобилно приложение за професионални шофьори на пътна помощ, които управляват възложени поръчки през Supabase REST API.

### Основни функционалности
1. **Удостоверяване** — Вход с имейл и парола чрез Supabase Auth, запазване на токен в `flutter_secure_storage`, биометричен вход, автоматичен изход след 24 часа неактивност.
2. **Статус на шофьора** — Тристепенен бутон (Онлайн/Зает/Офлайн), който контролира приемането на нови поръчки.
3. **Управление на поръчки** — Списък с поръчки, филтриране по статус, детайлен екран с бутони за действие и мини карта.
4. **Поток на поръчка** — assigned → on_route → arrived → completed (със снимка) или cancelled (с причина).
5. **Навигация** — Бутон "Навигирай" отваря Google Maps или Waze с координатите на клиента.
6. **Нотификации** — Локални известия за нови поръчки с персонализиран звук за аларма и бутони "Приеми"/"Откажи".
7. **Проследяване на локация** — Фоново изпращане на координати към Supabase на всеки 30 секунди при движение.
8. **Качване на снимки** — Камера при завършване на поръчка, качване в Supabase Storage.
9. **Офлайн режим** — Кеширане на данни, опашка за действия при липса на интернет.
10. **Профил** — Информация за шофьора, статистика, рейтинг, бутон за изход.

---

## 2. Потребителски пътеки (User Journeys)

### Пътека 1: Първи вход и получаване на поръчка
1. Шофьорът отваря приложението → Login екран
2. Въвежда имейл и парола → Натиска "Вход"
3. Приложението пита за активиране на биометричен вход
4. Успешен вход → Home екран със статус "Офлайн"
5. Шофьорът променя статуса на "Онлайн"
6. При нова поръчка: звукова нотификация + известие с "Приеми" и "Откажи"
7. Шофьорът натиска "Приеми" → Поръчката се отваря

### Пътека 2: Завършване на поръчка
1. Шофьорът отваря активната поръчка
2. Натиска "В движение" → статус on_route
3. Натиска "Навигирай" → Google Maps/Waze се отваря
4. Пристига на място → натиска "Пристигнах" → arrived
5. Завършва работа → натиска "Завърши" → отваря се камера
6. Прави снимка → качва се в Storage → поръчката е completed

### Пътека 3: Биометричен вход
1. При следващо отваряне на приложението
2. Проверка за запазен токен → показва екран за пръстов отпечатък
3. Шофьорът докосва сензора → автоматичен вход

### Пътека 4: Офлайн режим
1. Приложението губи интернет връзка
2. Показва се оранжев банер "Офлайн режим"
3. Показват се кешираните поръчки
4. Действията се поставят в опашка
5. При възстановяване на връзката → синхронизиране

---

## 3. Технически дизайн (Technical Design)

### Архитектура
- **State Management**: ChangeNotifier с Provider-подобен подход
- **Navigation**: Material Page Routes + Bottom Navigation Bar
- **Networking**: HTTP REST към Supabase
- **Local Storage**: flutter_secure_storage (токени) + shared_preferences (кеш)

### Компоненти

| Компонент | Технология | Отговорност |
|-----------|-----------|-------------|
| SupabaseService | http | REST API wrapper за auth, drivers, orders, storage |
| AuthService | ChangeNotifier | Управление на сесия, биометрия, 24ч таймер |
| NotificationService | flutter_local_notifications | Локални известия с alarm sound и action бутони |
| LocationService | ChangeNotifier | Фоново проследяване, изпращане към Supabase |

### Модели на данни
- **Driver**: id, user_id, full_name, phone_number, status, lat, lng, rating
- **Order**: id, driver_id, status, pickup_address, pickup_lat, pickup_lng, client_phone, vehicle_weight_kg, notes, photo_url, created_at, completed_at, cancel_reason

### API Endpoints
- `POST /auth/v1/token?grant_type=password` — Login
- `GET /rest/v1/drivers?user_id=eq.{id}` — Driver profile
- `PATCH /rest/v1/drivers?id=eq.{id}` — Update status/location
- `GET /rest/v1/orders?driver_id=eq.{id}` — Active orders
- `PATCH /rest/v1/orders?id=eq.{id}` — Update order status
- `POST /storage/v1/object/orders-photos/{file}` — Photo upload

---

## 4. Потребителски интерфейс (User Interface)

### Дизайн система
- **Фон**: #0a0a0a (тъмен)
- **Акцент**: #06d001 (неоново зелен)
- **Вторичен**: #f7a000 (кехлибарен за busy)
- **Повърхности**: Стъклени карти с rgba(255,255,255,0.05)
- **Типография**: SF Pro Display/Text, моноширинен за статистика

### Екрани
1. **Login** — Центрирана форма с лого, имейл, парола, бутон "Вход"
2. **Home** — Starfield фон, Status Toggle отгоре, хоризонтален списък с карти за поръчки (cover flow)
3. **Active Order** — Мини карта с OpenStreetMap, детайли за поръчката, бутони за действие, тап за обаждане
4. **Orders** — Вертикален списък с филтър чипове, pull-to-refresh
5. **Earnings** — Карти с приходи (днес/седмица/месец), списък с завършени поръчки
6. **Profile** — Аватар, име, рейтинг, статистика, настройки, бутон за изход
7. **Biometric** — Екран с икона за пръстов отпечатък, бутон за отключване

### Взаимодействия
- **Status Toggle** — Тапва се за bottom sheet с 3 опции, анимиран slide индикатор
- **Order Cards** — PageView с viewportFraction 0.85, 3D rotation ефект
- **Action Buttons** — Големи бутони (56dp min) за работа с ръкавици
- **Call Button** — Тапва се за обаждане чрез url_launcher
- **Navigate Button** — Отваря външна навигационна апликация

---

## 5. Тестова стратегия (Test Strategy)

### Единица тестове (Unit Tests)
- AuthService — login, logout, token refresh, biometric check
- SupabaseService — serialization/deserialization на Driver и Order модели
- Status transitions — валидиране на OrderStatus flow

### Интеграционни тестове
- Login → Home → Status change → Orders refresh
- Order flow: assigned → on_route → arrived → completed
- Offline mode: network loss → cached data → action queue → sync

### Ръчни тестове
- Biometric login на Android и iOS устройства
- Background location tracking при движение
- Notification sounds в безшумен режим
- Photo upload с различни размери изображения
- Battery optimization диалог на Android

### Мок режим
- Вграден mock mode за тестване без Supabase backend
- 3 тестови поръчки с различни статуси
- Mock driver профил с рейтинг 4.8

---

## 6. План за внедряване (Deployment Plan)

### Фаза 1: Основна функционалност (Седмица 1-2)
- [x] Login екран + Auth service
- [x] Bottom navigation + Main shell
- [x] Home екран със Status Toggle
- [x] Orders list екран
- [x] Active Order екран с бутони
- [x] Order flow (в движение/пристигнах/завърши/откажи)

### Фаза 2: Нотификации и фонови задачи (Седмица 3)
- [x] Local notifications с alarm sound
- [x] Foreground polling (10 сек)
- [x] Background polling (15 мин)
- [x] Notification action бутони

### Фаза 3: Локация и навигация (Седмица 4)
- [x] Background geolocation
- [x] Mini map на Active Order екрана
- [x] Навигация към Google Maps/Waze

### Фаза 4: Качване на снимки и офлайн режим (Седмица 5)
- [x] Camera integration
- [x] Supabase Storage upload
- [x] Offline caching
- [x] Action queue + sync

### Фаза 5: Профил и финални детайли (Седмица 6)
- [x] Profile екран
- [x] Earnings екран
- [x] Biometric login
- [x] Auto-logout 24h

### Сборка и публикуване
```bash
# Android
flutter build apk --release
flutter build appbundle --release

# iOS
flutter build ios --release
```

### Права и разрешения
- Android: Всички необходими права в AndroidManifest.xml
- iOS: Info.plist с location, camera, face ID permissions
- Google Play: Privacy policy, app signing
- App Store: App Store Connect, certificates
