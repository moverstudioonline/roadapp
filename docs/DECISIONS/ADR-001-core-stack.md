# ADR-001: Core Stack and Provider Strategy

## Status
Accepted

## Context
The project needs fast delivery, low ops overhead, and predictable costs, while supporting secure auth and real-time dispatch workflows.

## Decision
- Use Next.js App Router for frontend and API route handlers.
- Use Supabase for Postgres, Auth, Realtime, and RLS.
- Use Twilio only for OTP and SMS fallback.
- Use Viber as primary notification channel.
- Use Leaflet + OpenStreetMap for client maps.
- Use free/open geo provider strategy (Nominatim/Photon + OSRM).

## Consequences
- Faster implementation due to managed backend primitives.
- Lower map cost compared to Google Maps billing model.
- Need to handle free-provider quotas via caching and fallback.
- Strong access controls require disciplined RLS test coverage.
