# ADR-003 Admin Auth and Session Policy

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Engineering
- Related PRD sections: admin panel access

## Context
Barber/admin operations require secure but low-friction access during working hours.

## Decision
Use Supabase auth for admin users. Protect all `/admin` routes with middleware and server checks.
Define session timeout and re-auth behavior suitable for kiosk operations.

## Alternatives considered
- Custom JWT-only auth.
- Password gate without session management.

## Consequences
- Positive: standardized auth stack and route protection.
- Negative: requires clear kiosk/session re-entry policy.
- Follow-up tasks: define inactivity timeout and remember-me behavior.

## Acceptance criteria
- Unauthorized access to `/admin` is blocked.
- Session behavior is documented and matches runtime behavior.
- Auth audit trail is available for admin logins.

