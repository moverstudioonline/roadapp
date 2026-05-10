# Operations and Runbooks

## Monitoring Signals
- API latency and error rate
- OTP request and verification success rate
- Notification delivery success/failure by channel
- Active orders by status and assignment time

## Alerts (Minimum)
- OTP success drops below threshold.
- Notification failure rate spikes.
- API 5xx rate exceeds baseline.
- Dispatch assignment delay exceeds SLA.

## Incident Runbook (Short)
1. Identify impact and affected flow.
2. Mitigate user-facing failure (feature flag/fallback path).
3. Verify provider health (Supabase, Viber, Twilio, geo providers).
4. Apply rollback/hotfix.
5. Publish post-incident notes and preventive actions.

## Ownership
- Product owner: scope and priority decisions
- Engineering owner: implementation and reliability
- On-call owner: incident handling and communication
