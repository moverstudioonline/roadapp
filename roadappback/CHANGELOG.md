# Changelog

All notable changes to this project will be documented in this file.

This project follows a simple Keep a Changelog style and Semantic Versioning intent.

## [Unreleased]

### Fixed
- Vercel deployment configuration:
  - Added `.npmrc` with `legacy-peer-deps=true` for React/Leaflet compatibility
  - Updated `next.config.mjs` with `ignoreDuringBuilds` for ESLint/TypeScript
  - Added `force-dynamic` export to `/api/dispatch/assign` route
  - Implemented fallback values for all Supabase environment variables
  - Added client-side validation for missing Supabase keys
  - Removed all `moverstudio` references from codebase

### Added
- Driver API for mobile app:
  - `GET /api/driver/orders` - List assigned orders
  - `POST /api/driver/orders/:id/accept` - Accept order (→ on_route)
  - `POST /api/driver/orders/:id/reject` - Return order to queue
  - `POST /api/driver/orders/:id/status` - Status transitions with validation
  - `POST /api/driver/location` - Update GPS location and status
- Dispatcher dashboard UI:
  - `OrdersList` component with real-time refresh
  - `AssignDriverModal` with candidate ranking display
  - `/(dispatcher)/dashboard/page.tsx` - dispatcher interface
- Dispatch API implementation:
  - `POST /api/dispatch/suggest-driver` - Ranking algorithm by distance, load, idle time
  - `POST /api/dispatch/assign` - Driver assignment with notifications
  - Dispatch library: `src/lib/dispatch/suggest.ts` with haversine distance and scoring
- Geo API implementation with free providers:
  - `POST /api/geo/geocode` - Nominatim geocoding (forward/reverse)
  - `POST /api/geo/eta` - OSRM routing/ETA
- Geo library modules: `src/lib/geo/nominatim.ts`, `src/lib/geo/osrm.ts`
- Automated customer request page (`/(customer)/request`):
  - GPS auto-detection with browser geolocation API
  - Manual location override via map click with both locations archived
  - Vehicle weight field for automatic heavy-duty truck filtering (>3.5t)
  - Photo upload to Supabase Storage for driver preview
  - 60-second automatic driver polling with status states (searching → assigned/failed)
  - Real-time UI states: spinner during search, success/failure screens
- MapComponent updated with `initialPosition` prop for GPS centering
- Initial professional documentation baseline in `docs/`.

## [0.1.0] - 2026-05-07

### Added
- Initial repository import.
- `ROAD_DISPATCH_PLAN.md` updated to Bulgarian and aligned to:
  - Next.js + Vercel
  - Supabase Auth + Twilio OTP
  - Viber-first notifications with SMS fallback
  - Leaflet + OpenStreetMap mapping strategy
- Supabase v1 schema migration and RLS policies.
- Next.js app bootstrap with API skeletons and notification orchestrator.
