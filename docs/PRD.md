# Product Requirements Document (PRD)

## Product
Road Dispatch Platform

## Problem
Roadside assistance operations need fast intake, reliable driver assignment, and transparent customer communication.

## Goals
- Reduce time from request creation to driver assignment.
- Provide real-time status visibility for customer and dispatcher.
- Keep auth and operations secure with low engineering overhead.
- Keep map costs near zero using Leaflet + OpenStreetMap.

## Roles
- Customer
- Driver
- Dispatcher
- Admin

## MVP Scope
- Phone OTP login (Supabase Auth + Twilio).
- Create and manage roadside assistance orders.
- Dispatcher assignment workflow.
- Driver status updates in real time.
- Viber-first notifications with SMS fallback.
- Map-based location selection and live tracking view.

## Out of Scope (MVP)
- Advanced pricing engine and invoicing automation.
- Marketplace auctions between drivers.
- Complex BI dashboards.

## Success Metrics
- Assignment time under 60 seconds (median).
- OTP success rate above 95%.
- Notification delivery success above 98% with fallback.
- Dispatcher action error rate below 2%.

## Non-Functional Requirements
- Role-based access with RLS.
- Audit trail for critical order actions.
- Scalable serverless API on Vercel.
- Production observability and incident runbooks.
