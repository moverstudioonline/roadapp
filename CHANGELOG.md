# Changelog

All notable changes to this project will be documented in this file.

This project follows a simple Keep a Changelog style and Semantic Versioning intent.

## [Unreleased]

### Added
- Geo API implementation with free providers:
  - `POST /api/geo/geocode` - Nominatim geocoding (forward/reverse)
  - `POST /api/geo/eta` - OSRM routing/ETA
- Geo library modules: `src/lib/geo/nominatim.ts`, `src/lib/geo/osrm.ts`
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
