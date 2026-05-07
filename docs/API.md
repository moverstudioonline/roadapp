# API Specification (MVP)

Base: Next.js Route Handlers under `src/app/api`

## Auth

### `POST /api/auth/request-otp`
Request:
```json
{ "phone": "+359XXXXXXXXX" }
```
Response:
```json
{ "ok": true }
```

### `POST /api/auth/verify-otp`
Request:
```json
{ "phone": "+359XXXXXXXXX", "token": "123456" }
```
Response:
```json
{ "ok": true, "userId": "uuid" }
```

## Orders

### `POST /api/orders`
Request:
```json
{
  "pickupAddress": "Sofia...",
  "pickupLat": 42.6977,
  "pickupLng": 23.3219,
  "notes": "Flat tire"
}
```
Response:
```json
{
  "ok": true,
  "order": {
    "id": "uuid",
    "status": "new",
    "created_at": "timestamp"
  }
}
```

## Dispatch

### `POST /api/dispatch/suggest-driver` (planned)
Returns ranked candidate drivers by distance, load, and SLA rules.

## Notifications

### `POST /api/notifications/send` (planned)
Sends through Viber first, then SMS fallback.

## Geo

### `POST /api/geo/geocode`
Address ↔ coordinates via Nominatim (OpenStreetMap). Supports both forward and reverse geocoding.

**Request (forward - address to coordinates):**
```json
{ "address": "бул. Витоша 100, София" }
```

**Request (reverse - coordinates to address):**
```json
{ "lat": 42.6977, "lng": 23.3219 }
```

**Response:**
```json
{
  "ok": true,
  "result": {
    "lat": 42.6858,
    "lng": 23.3185,
    "displayName": "булевард Витоша, 100...",
    "address": { "road": "Витоша", "house_number": "100", "city": "София" }
  }
}
```

### `POST /api/geo/eta`
Route duration and distance via OSRM (free routing engine).

**Request:**
```json
{
  "fromLat": 42.6977,
  "fromLng": 23.3219,
  "toLat": 42.6858,
  "toLng": 23.3185
}
```

**Response:**
```json
{
  "ok": true,
  "eta": {
    "durationSeconds": 420,
    "durationText": "7 мин",
    "distanceMeters": 2100
  }
}
```

## Error Model
- `400` invalid request
- `401` unauthorized
- `403` forbidden (RLS/role)
- `500` unexpected server error
