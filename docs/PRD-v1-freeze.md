# PRD v1 Build Freeze

Date: 2026-02-20
Source of truth: NotebookLM `MohammedHechachi Booking`
Goal: Convert PRD intent into locked engineering contracts before implementation.

## Critical Decisions To Freeze

1. Queue state machine
- Values: `pending`, `approved`, `serving`, `completed`, `deleted`.
- Entry and exit conditions per state are explicit.
- No extra runtime-only custom states.

Acceptance criteria:
- API, DB enum/check, and UI filters use the exact same values.
- Invalid transitions are rejected server-side.

2. Customer identity and session persistence
- Non-auth customer identity is device/session token based.
- Token storage, rotation rules, and duplicate-join behavior are defined.

Acceptance criteria:
- Refreshing page preserves active queue relation.
- Duplicate join protection is deterministic and documented.

3. Admin auth and session behavior
- Admin auth method locked (Supabase auth + protected admin routes).
- Session duration and re-auth behavior for kiosk/operator usage are defined.

Acceptance criteria:
- All `/admin` routes enforce auth.
- Session behavior supports uninterrupted working-day operations.

4. DB schema and RLS boundary
- Base tables locked: `shops`, `queue_entries`, `admin_users`, `push_subscriptions`, `analytics_daily`.
- RLS rules for public vs admin access are explicit.

Acceptance criteria:
- Public reads never expose PII.
- Admin mutations are scoped by `shop_id`.

5. Atomic `Next` queue transition
- Single RPC/transaction for `serving -> completed` and `next approved -> serving`.

Acceptance criteria:
- Either full success or full rollback.
- No double-serving or no-serving inconsistent states.

6. Realtime update strategy
- Supabase Realtime channel + event handling contract is fixed.

Acceptance criteria:
- Public/admin queues converge within target latency.
- Reconnect behavior is documented and tested.

7. Push notification contract
- Trigger points: `approved`, `top2`, `#1`, `serving`.
- Retry/fallback behavior for failed push delivery is defined.

Acceptance criteria:
- Push payload schema versioned.
- Device subscription lifecycle documented.

8. Analytics aggregation policy
- Pre-aggregation schedule or trigger strategy locked.

Acceptance criteria:
- Dashboard query SLA target defined and measurable.

## Freeze Exit Criteria
- All critical ADRs marked `Accepted`.
- Open questions list is empty or explicitly deferred with owner/date.
- First vertical slice scope is approved.
