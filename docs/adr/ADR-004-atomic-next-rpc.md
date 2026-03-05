# ADR-004 Atomic Next RPC

- Status: Accepted
- Date: 2026-02-20
- Decision owner: Engineering
- Related PRD sections: next/serve workflow

## Context
Queue progression must never produce inconsistent states under retries or partial failures.

## Decision
Implement `Next` as a single DB transaction exposed via RPC.
Operation atomically marks current `serving` entry as `completed` and promotes next `approved` to `serving`.

## Alternatives considered
- Two sequential client/API mutations.
- Optimistic client update followed by eventual correction.

## Consequences
- Positive: consistency and recovery safety.
- Negative: requires careful SQL and contention handling.
- Follow-up tasks: idempotency keys/retry rules and race-condition tests.

## Acceptance criteria
- No partial state commit on failure.
- Concurrent `Next` calls preserve a single `serving` entry.
- RPC behavior is covered by integration tests.

