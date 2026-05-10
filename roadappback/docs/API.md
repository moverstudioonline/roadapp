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

### `POST /api/dispatch/suggest-driver`
Returns ranked driver candidates by distance, active orders, and idle time.

**Request:**
```json
{
  "pickupLat": 42.6977,
  "pickupLng": 23.3219,
  "orderId": "uuid",
  "serviceAreaId": "uuid",
  "limit": 3
}
```

**Response:**
```json
{
  "ok": true,
  "count": 3,
  "candidates": [
    {
      "driverId": "uuid",
      "fullName": "Иван Иванов",
      "phone": "+359...",
      "currentLat": 42.6858,
      "currentLng": 23.3185,
      "status": "online",
      "activeOrdersCount": 0,
      "lastAssignmentAt": null,
      "distanceKm": 1.5,
      "vehiclePlate": "СА1234ХХ",
      "vehicleType": "платформа",
      "score": 65.5
    }
  ]
}
```

### `POST /api/dispatch/assign`
Assigns a driver to an order. Updates order status, driver status, and sends notification.

**Request:**
```json
{
  "orderId": "uuid",
  "driverId": "uuid",
  "notifyDriver": true
}
```

**Response:**
```json
{
  "ok": true,
  "order": { "id": "uuid", "status": "assigned", ... },
  "notification": { "ok": true, "channel": "viber" }
}
```

## Notifications

### `POST /api/notifications/send` (planned)
Sends notification through Viber first, then SMS fallback.

**Request:**
```json
{
  "orderId": "uuid",
  "recipientId": "uuid",
  "recipientPhone": "+359...",
  "templateKey": "driver_new_assignment",
  "messageText": "Нова поръчка: ..."
}
```

**Response:**
```json
{
  "ok": true,
  "channel": "viber",
  "deduplicated": false
}
```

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

## Driver API

### `GET /api/driver/orders`
Returns orders assigned to the authenticated driver (assigned, on_route, arrived).

**Response:**
```json
{
  "ok": true,
  "orders": [
    {
      "id": "uuid",
      "status": "assigned",
      "pickup_address": "...",
      "customer": { "full_name": "...", "phone": "..." }
    }
  ]
}
```

### `POST /api/driver/orders/:id/accept`
Driver accepts assigned order. Changes status to `on_route`.

**Response:** `{ "ok": true, "order": {...} }`

### `POST /api/driver/orders/:id/reject`
Driver rejects order. Returns it to queue (status `new`).

**Response:** `{ "ok": true, "order": {...}, "message": "Order returned to queue" }`

### `POST /api/driver/orders/:id/status`
Update order status. Valid transitions: `assigned`→`on_route`→`arrived`→`completed`.

**Request:** `{ "status": "arrived" }`

**Response:** `{ "ok": true, "order": {...} }`

### `POST /api/driver/location`
Update driver location and optionally status.

**Request:**
```json
{
  "lat": 42.6977,
  "lng": 23.3219,
  "status": "online"
}
```

**Response:** `{ "ok": true, "driver": {...} }`

## Error Model
- `400` invalid request
- `401` unauthorized
- `403` forbidden (RLS/role)
- `500` unexpected server error
