-- Manual RLS verification script.
-- Run after migrations in Supabase SQL editor (as postgres/service role).

begin;

-- Setup fixtures
with s as (
  select id from public.shops where slug = 'default'
)
insert into public.queue_entries (shop_id, full_name, device_token_hash, status)
select s.id, 'Test Public Approved', 'hash-approved', 'approved' from s
union all
select s.id, 'Test Public Pending', 'hash-pending', 'pending' from s;

-- 1) Public read should return only approved/serving rows.
set local role anon;
select id, full_name, status
from public.queue_entries
order by created_at desc
limit 10;
reset role;

-- 2) Public queue join goes through RPC and returns pending by default.
set local role anon;
select id, status, full_name
from public.join_queue('default', 'Anon Pending OK', 'anon-device-token-123456', 'remote');
reset role;

-- 3) Authenticated non-admin should not update/delete queue rows.
set local role authenticated;
update public.queue_entries
set full_name = 'Should Fail'
where full_name = 'Test Public Approved';

delete from public.queue_entries
where full_name = 'Test Public Approved';
reset role;

-- 4) Admin checks require JWT sub of a real admin_users.user_id.
-- Example:
--   set local role authenticated;
--   select set_config('request.jwt.claim.sub', '<admin_user_uuid>', true);
--   update public.queue_entries set status = 'serving' where full_name = 'Test Public Approved';
--   delete from public.queue_entries where full_name = 'Test Public Pending';
--   reset role;

rollback;
