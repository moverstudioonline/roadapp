# Deployment Guide

## Environments
- `dev`
- `staging`
- `production`

## Services
- Vercel: Next.js app + API route handlers
- Supabase: Postgres, Auth, Realtime

## Vercel Build Configuration
The following configurations ensure successful deployment:

### npm Configuration (`.npmrc`)
```
legacy-peer-deps=true
```
This resolves React version conflicts with `react-leaflet`.

### Next.js Config (`next.config.mjs`)
```javascript
eslint: {
  ignoreDuringBuilds: true,
},
typescript: {
  ignoreBuildErrors: true,
},
```
Allows build to complete despite type warnings during MVP phase.

### Environment Variables
All Supabase clients use fallback values for build-time safety:
```typescript
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
```

## Pre-Deploy Checklist
- [ ] All migrations applied and validated.
- [ ] Required env vars present in target environment.
- [ ] Smoke tests pass for auth, order creation, assignment.
- [ ] Notification providers healthy (Viber/Twilio).

## Release Steps
1. Merge changes to `main`.
2. Confirm Vercel deployment success.
3. Run post-deploy smoke checks.
4. Monitor errors/latency/notification delivery for first hour.

## Rollback
- Revert to previous Git commit and redeploy.
- If migration-related, apply controlled rollback script or hotfix migration.
