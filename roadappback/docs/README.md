# Documentation Index

This folder contains project and engineering documentation maintained in parallel with implementation.

За общ преглед на проекта вижте [README.md](../../README.md) в root директорията. За backend специфична документация вижте [roadappback/README.md](../README.md).

## Core Documents

- `PRD.md` - product requirements and scope.
- `ARCHITECTURE.md` - technical architecture and key flows
- `API.md` - API contracts and examples
- `DB_SCHEMA.md` - schema, RLS model, and migration conventions
- `SECURITY.md` - security controls and threat-focused checklist
- `DEPLOYMENT.md` - environment and release/rollback process
- `TEST_PLAN.md` - testing strategy and acceptance criteria
- `OPERATIONS.md` - monitoring, alerting, incident runbooks

## Decision Log

- `DECISIONS/ADR-000-template.md` - ADR template
- `DECISIONS/ADR-001-core-stack.md` - core architecture decisions

## Other Documentation

- `CHANGELOG.md` (in parent directory) - release notes and version history
- `ROAD_DISPATCH_PLAN.md` (in parent directory) - detailed implementation plan
- `DEPLOYMENT_ARCHITECTURE.md` (in root directory) - deployment strategy for web and mobile

## Maintenance Rules

1. Every feature PR updates relevant docs.
2. API/DB/security changes must include matching doc updates.
3. Major decisions must be captured in an ADR.
4. Release notes are recorded in `CHANGELOG.md`.
