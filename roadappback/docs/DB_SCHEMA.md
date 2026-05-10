# Database Schema and RLS

Primary schema is maintained in:
- `supabase/migrations/20260507133000_v1_core.sql`

## Main Tables
- `profiles`
- `service_areas`
- `drivers`
- `vehicles`
- `orders`
- `order_events`
- `notifications`

## Role Model
- `customer`
- `driver`
- `dispatcher`
- `admin`

## RLS Summary
- Customers can read their own orders.
- Drivers can read and update assigned orders.
- Dispatchers/admins can read and manage operational data.
- Notifications are operational-only data.

## Migration Rules
1. One migration per logical change set.
2. Include policy updates together with schema updates.
3. Never edit an already-applied migration in production.
4. Add rollback notes in PR description when applicable.

## Data Integrity Rules
- Use explicit status enums/check constraints.
- Keep notification idempotency keys unique.
- Record order lifecycle transitions in `order_events`.
