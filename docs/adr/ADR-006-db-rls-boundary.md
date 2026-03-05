# ADR-006 DB Schema and RLS Boundary

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Engineering
- Related PRD sections: data model and security

## Context
Data isolation and privacy are central to safe public queue access and admin operations.

## Decision
Freeze base schema for `shops`, `queue_entries`, `admin_users`, `push_subscriptions`, `analytics_daily`.
Apply RLS so public users have minimum permissions and admins are scoped by `shop_id`.

## Alternatives considered
- Broad service-role access with app-layer filtering.
- Delayed RLS setup after feature build.

## Consequences
- Positive: stronger privacy/security baseline.
- Negative: initial setup effort and policy complexity.
- Follow-up tasks: policy test suite and PII field audit.

## Acceptance criteria
- Public role cannot read sensitive fields.
- Admin role cannot access other shops' rows.
- Policy tests pass for allowed/denied scenarios.

