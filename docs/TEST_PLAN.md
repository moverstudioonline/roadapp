# Test Plan

## Test Levels
- Unit tests for pure business logic.
- Integration tests for API + DB behavior.
- End-to-end tests for critical user journeys.

## Critical Journeys
1. Phone OTP login success/failure flow.
2. Customer creates order with map coordinates.
3. Dispatcher assigns driver and status updates propagate.
4. Notification flow uses Viber first, then SMS fallback on failure.

## Acceptance Criteria
- Unauthorized users cannot access protected records.
- Order status transitions follow allowed sequence.
- Duplicate notification events are prevented.
- Geo endpoints return stable, validated responses.

## Regression Scope
- Auth endpoints
- Orders lifecycle endpoints
- Dispatch suggestion logic
- Notification orchestrator
- RLS-sensitive queries
