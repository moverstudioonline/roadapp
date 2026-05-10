# Security Guide

## Authentication
- Supabase Auth with phone OTP (Twilio provider).
- No custom password storage.
- No custom JWT signing logic.

## Authorization
- RLS enforces data access by role.
- API handlers must rely on authenticated user context.
- Service role key is restricted to server-side trusted paths only.

## Secrets
- Keep secrets in environment variables.
- Do not commit `.env` files.
- Rotate provider keys on incident or leak suspicion.

## Notification Security
- Use idempotency key per business event.
- Record provider response IDs for traceability.
- Sanitize message templates and avoid PII overexposure.

## Operational Security Checklist
- [ ] RLS policy review before release.
- [ ] Rate limiting for OTP and public endpoints.
- [ ] Webhook signature verification for providers.
- [ ] Audit trail coverage for critical actions.
