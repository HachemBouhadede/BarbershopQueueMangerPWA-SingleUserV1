# ADR-001 Queue State Machine

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Product + Engineering
- Related PRD sections: queue flow

## Context
Queue flow requires deterministic transitions for customer visibility and admin operations.

## Decision
The only queue states are `pending`, `approved`, `serving`, `completed`, `deleted`.
All transitions are validated server-side.

## Alternatives considered
- Free-form string states.
- Client-side transition validation only.

## Consequences
- Positive: stable analytics, predictable UI filters, fewer edge cases.
- Negative: requires migration for future new states.
- Follow-up tasks: define transition matrix and enforce in DB/API.

## Acceptance criteria
- Transition matrix exists in docs and tests.
- Invalid transitions return explicit errors.
- UI badges and filters map 1:1 to allowed states.

