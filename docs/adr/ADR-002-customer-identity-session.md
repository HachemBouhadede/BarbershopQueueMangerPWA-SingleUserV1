# ADR-002 Customer Identity and Session

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Engineering
- Related PRD sections: public join flow

## Context
Customers do not authenticate, but must retain queue context and be protected against abuse.

## Decision
Use device/session token identity for public users with deterministic duplicate-join policy.
Persist token client-side and map to queue entries server-side.

## Alternatives considered
- Mandatory customer auth.
- Name/phone only without device token.

## Consequences
- Positive: low-friction join, continuity after refresh.
- Negative: edge cases for incognito/cache clears.
- Follow-up tasks: token lifecycle spec and abuse thresholds.

## Acceptance criteria
- Refresh preserves active entry association.
- Duplicate joins from same token are blocked or merged as specified.
- Public endpoints never expose sensitive data unnecessarily.

