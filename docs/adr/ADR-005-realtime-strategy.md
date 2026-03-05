# ADR-005 Realtime Strategy

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Engineering
- Related PRD sections: live queue updates

## Context
Queue visibility depends on low-latency updates for both public and admin views.

## Decision
Use Supabase Realtime subscriptions as primary update channel.
Define reconnect/backfill strategy for dropped sockets.

## Alternatives considered
- Fixed-interval polling.
- Hybrid polling-first model.

## Consequences
- Positive: faster updates, lower polling overhead.
- Negative: requires resilient reconnect and stale-state handling.
- Follow-up tasks: sequence/version checks for out-of-order events.

## Acceptance criteria
- UI update latency target is measurable and met.
- Reconnect restores accurate state without full page reload.
- Event handlers are tested for duplicate/out-of-order events.

