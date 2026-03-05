# Sprint 1 Implementation Checklist

Date: 2026-02-20
Inputs: ADR-001..ADR-006 (Accepted)
Primary outcome: Deliver first vertical slice `Join -> Approve -> Serve` with secure foundations.

## 1) Project Bootstrap
- [ ] Initialize app workspace (Next.js + TypeScript + ESLint + Tailwind + App Router).
- [ ] Add `.env.example` with Supabase URL/anon key/service role placeholders.
- [ ] Add baseline CI: install, lint, typecheck.

Definition of done:
- [ ] App runs locally and in preview deployment.
- [ ] CI passes on main branch.

## 2) Database and Security Foundation (ADR-006)
- [ ] Create SQL migrations for: `shops`, `queue_entries`, `admin_users`, `push_subscriptions`, `analytics_daily`.
- [ ] Add constraints/indexes: `shop_id`, `status`, `created_at`, active queue lookup indexes.
- [ ] Define and enable RLS policies for public and admin access boundaries.
- [ ] Add policy test SQL for allowed/denied scenarios.

Definition of done:
- [ ] Public role cannot read PII fields.
- [ ] Admin access is scoped to own `shop_id`.
- [ ] Migration up/down tested in clean database.

## 3) Queue State Machine Contract (ADR-001)
- [ ] Enforce allowed states: `pending`, `approved`, `serving`, `completed`, `deleted`.
- [ ] Implement server-side transition validation.
- [ ] Add transition matrix doc and tests.

Definition of done:
- [ ] Invalid state transitions are rejected with explicit error codes.
- [ ] UI filters use only allowed states.

## 4) Customer Identity and Session (ADR-002)
- [ ] Implement device/session token generation and persistence.
- [ ] Hash token before persistence in DB.
- [ ] Define duplicate-join behavior (block/merge/update) and implement it server-side.
- [ ] Add restore-active-entry logic after refresh.

Definition of done:
- [ ] Customer refresh preserves active queue context.
- [ ] Duplicate-join behavior is deterministic and tested.

## 5) Admin Auth and Route Protection (ADR-003)
- [ ] Configure Supabase admin auth flow.
- [ ] Protect all `/admin` routes with middleware + server checks.
- [ ] Define session timeout and re-auth behavior for kiosk usage.

Definition of done:
- [ ] Unauthenticated users cannot access any `/admin` page.
- [ ] Auth/session behavior matches documented policy.

## 6) Atomic `Next` RPC (ADR-004)
- [ ] Implement Postgres function/RPC for `Next` transition:
      `serving -> completed` and next `approved -> serving` atomically.
- [ ] Add concurrency protection (transaction + locking strategy).
- [ ] Add integration tests for retries and concurrent calls.

Definition of done:
- [ ] No partial commits on failure.
- [ ] Concurrent `Next` calls preserve exactly one `serving` entry.

## 7) Realtime Queue Updates (ADR-005)
- [ ] Add Supabase Realtime subscriptions for queue updates.
- [ ] Implement reconnect and state backfill behavior.
- [ ] Handle duplicate/out-of-order events using version/updated timestamp checks.

Definition of done:
- [ ] Public/admin queue updates converge within target latency.
- [ ] Reconnect restores accurate queue without full reload.

## 8) Vertical Slice Delivery
- [ ] Public: join queue form + current position module.
- [ ] Admin: approve entry, mark serving, invoke `Next`.
- [ ] Shared: live queue list reflecting realtime state.

Definition of done:
- [ ] End-to-end flow works in deployed preview:
      `Join -> Approved -> Serving -> Completed`.
- [ ] No manual DB edits needed for normal operation.

## 9) Sprint 1 QA Gate
- [ ] Happy-path E2E test for vertical slice.
- [ ] Security checks for RLS and `/admin` protection.
- [ ] Failure-path checks: duplicate join, reconnect, concurrent `Next`.

Definition of done:
- [ ] QA checklist fully green.
- [ ] Demo script recorded for acceptance.

## Recommended Execution Order (Day-by-day)
1. Day 1: Sections 1-2
2. Day 2: Sections 3-4
3. Day 3: Section 5
4. Day 4: Section 6
5. Day 5: Sections 7-8
6. Day 6: Section 9 + fixes

## Out of Scope for Sprint 1
- Appointment scheduling
- Payments
- SMS fallback channel
- Predictive analytics
- Multi-tenant SaaS UI
