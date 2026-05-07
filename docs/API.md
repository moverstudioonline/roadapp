# API Specification (MVP)

Base: Next.js Route Handlers under `apps/web/src/app/api`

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

### `POST /api/geo/geocode` (planned)
Address to coordinates via provider abstraction.

### `POST /api/geo/eta` (planned)
ETA from routing provider.

## Error Model
- `400` invalid request
- `401` unauthorized
- `403` forbidden (RLS/role)
- `500` unexpected server error
