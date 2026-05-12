# Avante - Roadside Assistance Driver App

Flutter mobile app for roadside assistance drivers connecting to a Supabase REST API.

Това е мобилното приложение за шофьори в Road Assistance Platform. За общ преглед на целия проект вижте [README.md](../README.md) в root директорията. За backend документация вижте [roadappback/README.md](../roadappback/README.md).

## Features

### Authentication
- Email + password login via Supabase Auth (`POST /auth/v1/token?grant_type=password`)
- Secure token storage with `flutter_secure_storage`
- Auto-login on next app open
- Biometric login (fingerprint) after first login
- Auto-logout after 24 hours of inactivity

### Driver Status
- 3-state toggle: **Online / Busy / Offline**
- Persists between app restarts via Supabase
- Visual neon glow effects per status
- Bottom sheet picker for status change

### Orders Management
- List of assigned orders with status badges
- Horizontal cover flow card layout on home screen
- Filter by status (All, Active, Completed, Cancelled)
- Pull-to-refresh support
- Offline mode with cached data

### Order Flow
- **New** → "В движение" (on_route)
- **In Transit** → "Пристигнах" (arrived)
- **Arrived** → "Завърши" (completed) + photo upload
- **Cancel** → with reason text field

### Notifications
- `flutter_local_notifications` with max importance
- Custom alarm sound (`assets/sounds/alarm.mp3`)
- Action buttons: "Приеми" and "Откажи"
- Deep link to active order screen
- Foreground polling every 10 seconds
- Background polling every 15 minutes

### Location Tracking
- Background geolocation with `flutter_background_geolocation`
- ACTIVITY_TYPE_AUTOMOTIVE mode
- Sends lat/lng every 30 seconds when moving (50m distance filter)
- Auto-starts/stops based on driver status and active orders

### Navigation
- "Навигирай" button opens Google Maps or Waze
- Mini map on active order screen (OpenStreetMap dark theme)
- Customer location pin with green accent

### Photo Upload
- Camera opens on order completion
- Uploads to Supabase Storage (`orders-photos` bucket)
- Saves URL to `orders.photo_url` column
- Shows completed order photo

### Profile Screen
- Driver info: full_name, phone, vehicle_type, rating
- Stats: orders completed today and this month
- Settings menu
- Logout button

### Offline Mode
- Cache orders via `SharedPreferences`
- "Офлайн режим" banner when no connection
- Queue pending actions and sync when online

## Tech Stack

| Component | Package |
|-----------|---------|
| Auth | Supabase REST API + flutter_secure_storage |
| Biometric | local_auth |
| Notifications | flutter_local_notifications |
| Background Tasks | background_fetch |
| Location | flutter_background_geolocation |
| Maps | flutter_map + OpenStreetMap |
| Camera | image_picker |
| Network | http |
| Storage | flutter_secure_storage + shared_preferences |
| Connectivity | connectivity_plus |

## Project Structure

```
lib/
├── main.dart              # Entry point, theme, auth gate
├── models/
│   ├── enums.dart         # DriverStatus, OrderStatus
│   ├── driver.dart        # Driver model
│   └── order.dart         # Order model
├── screens/
│   ├── login_screen.dart       # Email/password login
│   ├── main_shell.dart         # Bottom navigation
│   ├── home_screen.dart        # Dashboard with status + orders
│   ├── active_order_screen.dart # Order details + actions + map
│   ├── orders_screen.dart      # Order list with filters
│   ├── earnings_screen.dart    # Earnings stats
│   └── profile_screen.dart     # Driver profile + logout
├── services/
│   ├── supabase_service.dart   # REST API wrapper
│   ├── auth_service.dart       # Auth + biometric management
│   ├── notification_service.dart # Local notifications
│   └── location_service.dart   # Background tracking
└── widgets/
    └── status_toggle.dart      # 3-state animated toggle
```

## Supabase Configuration

### Tables

**drivers**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | FK to auth.users |
| full_name | text | Driver name |
| phone_number | text | Phone |
| status | text | available / busy / offline |
| lat | float8 | Latitude |
| lng | float8 | Longitude |
| rating | float8 | 1-5 rating |
| created_at | timestamptz | Creation time |
| updated_at | timestamptz | Last update |

**orders**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| driver_id | uuid | FK to drivers |
| status | text | assigned / on_route / arrived / completed / cancelled |
| pickup_address | text | Address |
| pickup_lat | float8 | Latitude |
| pickup_lng | float8 | Longitude |
| client_phone | text | Phone |
| vehicle_weight_kg | int4 | Weight |
| notes | text | Notes |
| photo_url | text | Photo URL |
| created_at | timestamptz | Creation time |
| completed_at | timestamptz | Completion time |
| cancel_reason | text | Cancellation reason |

### Storage
- Bucket: `orders-photos` - public bucket for order completion photos

## Setup

### Local toolchain

- Install Flutter and Android SDK on the machine; do not commit `android-sdk/` or a bundled JDK into the repo.
- After cloning, run `flutter pub get` from `avante/`.
- On first Android build, Flutter writes `android/local.properties` with `flutter.sdk` and `sdk.dir` paths for that machine only.

### 1. Configure Supabase

Update `lib/services/supabase_service.dart`:
```dart
final String _baseUrl = 'https://your-project.supabase.co';
final String _anonKey = 'your-anon-key';
```

### 2. Install Dependencies

```bash
flutter pub get
```

### 3. Add Alarm Sound

Place `alarm.mp3` in `assets/sounds/alarm.mp3`. This is used for new order notifications.

### 4. Run

```bash
# Debug
flutter run

# Build APK
flutter build apk --release

# Build App Bundle
flutter build appbundle --release

# Build iOS
flutter build ios --release
```

### 5. Android Permissions

The app requires these permissions (already configured in `AndroidManifest.xml`):
- `INTERNET`
- `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` / `ACCESS_BACKGROUND_LOCATION`
- `FOREGROUND_SERVICE` (with `FOREGROUND_SERVICE_LOCATION`)
- `USE_BIOMETRIC` / `USE_FINGERPRINT`
- `CAMERA`
- `POST_NOTIFICATIONS` (Android 13+)
- `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM`

### 6. iOS Configuration

Configured in `ios/Runner/Info.plist`:
- Location usage descriptions
- Camera usage description
- Face ID usage description
- Background modes: location, fetch, remote-notification
- URL schemes for Google Maps and Waze

## Environment Variables

Create a `.env` file (optional, or hardcode in `supabase_service.dart`):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

## Order Status Flow

```
assigned → on_route → arrived → completed
   ↓
cancelled (with reason)
```

## Mock Mode

The app includes a built-in mock mode for testing without a Supabase backend. Set `_mockMode = true` in `supabase_service.dart` to use mock data.

## Design

- Dark theme (#0a0a0a background)
- Neon green accent (#06d001)
- Glass card surfaces with subtle borders
- Large touch targets (minimum 56dp) for gloved use
- Bulgarian language throughout
- Starfield particle background animation
