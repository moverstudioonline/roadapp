# Architecture

## Stack
- Frontend/API: Next.js (App Router + Route Handlers)
- Auth/DB/Realtime: Supabase
- Notifications: Viber primary, Twilio SMS fallback
- Maps: Leaflet + OpenStreetMap tiles
- Geocoding/Routing: Nominatim/Photon + OSRM
- Hosting: Vercel + Supabase cloud

## High-Level Flow
1. Customer logs in with phone OTP.
2. Customer creates order with map-selected coordinates.
3. Dispatcher assigns nearest available driver.
4. Driver updates status (`assigned -> on_route -> arrived -> completed`).
5. Notifications are sent through orchestrator (Viber, then SMS fallback).
6. Customer and dispatcher receive real-time updates.

## Core Components
- `apps/web/src/app/api/auth/*` - OTP auth endpoints
- `apps/web/src/app/api/orders/*` - order lifecycle endpoints
- `apps/web/src/app/api/dispatch/*` - assignment suggestions
- `apps/web/src/lib/notifications/orchestrator.ts` - channel fallback logic
- `apps/web/src/components/maps/MapComponent.tsx` - client-side Leaflet map
- `supabase/migrations/*` - schema and RLS source of truth

## Data Security Model
- Row-level security by role.
- Service role key used only on trusted server-side paths.
- No custom JWT issuance or storage.

## Design Constraints
- No Google Maps billing dependency.
- Keep provider abstraction for geocoding/routing and notifications.
- Preserve idempotency for notification sends.
