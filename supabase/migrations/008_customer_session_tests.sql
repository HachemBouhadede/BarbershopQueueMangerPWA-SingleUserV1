-- Customer identity/session contract checks.
-- Run manually in Supabase SQL editor.

begin;

do $$
declare
  a public.queue_entries;
  b public.queue_entries;
  c public.queue_entries;
  d public.queue_entries;
  restored public.queue_entries;
begin
  update public.shops
  set auto_approve_remote = false,
      local_join_auto_approve = true
  where slug = 'default';

  -- remote join -> pending (default)
  select * into a
  from public.join_queue('default', 'Remote Client', 'token-remote-123456', 'remote');

  if a.status <> 'pending' then
    raise exception 'expected remote join to be pending, got %', a.status;
  end if;

  -- duplicate remote join returns same active row (deterministic)
  select * into b
  from public.join_queue('default', 'Remote Client Renamed', 'token-remote-123456', 'remote');

  if b.id <> a.id then
    raise exception 'expected duplicate join to reuse same row';
  end if;

  if b.full_name <> 'Remote Client Renamed' then
    raise exception 'expected duplicate join to refresh full_name';
  end if;

  -- local join -> approved
  select * into c
  from public.join_queue('default', 'Local Client', 'token-local-123456', 'local');

  if c.status <> 'approved' then
    raise exception 'expected local join to be approved, got %', c.status;
  end if;

  -- remote auto-approve on -> approved
  update public.shops
  set auto_approve_remote = true
  where slug = 'default';

  select * into d
  from public.join_queue('default', 'Remote Auto', 'token-remote-auto-123456', 'remote');

  if d.status <> 'approved' then
    raise exception 'expected remote auto-approved join, got %', d.status;
  end if;

  -- restore active entry by device token
  select * into restored
  from public.get_active_entry('default', 'token-local-123456');

  if restored.id <> c.id then
    raise exception 'expected restored active entry to match local entry';
  end if;
end;
$$;

rollback;
