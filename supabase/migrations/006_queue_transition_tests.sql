-- Transition matrix validation script.
-- Run manually in Supabase SQL editor.

begin;

do $$
declare
  shop_uuid uuid;
  entry_uuid uuid;
begin
  select id into shop_uuid
  from public.shops
  where slug = 'default';

  if shop_uuid is null then
    raise exception 'default shop not found';
  end if;

  insert into public.queue_entries (shop_id, full_name, device_token_hash, status)
  values (shop_uuid, 'Transition Test', 'hash-transition-test', 'pending')
  returning id into entry_uuid;

  -- valid: pending -> approved
  update public.queue_entries
  set status = 'approved'
  where id = entry_uuid;

  -- valid: approved -> serving
  update public.queue_entries
  set status = 'serving'
  where id = entry_uuid;

  -- valid: serving -> completed
  update public.queue_entries
  set status = 'completed'
  where id = entry_uuid;
end;
$$;

do $$
declare
  shop_uuid uuid;
  entry_uuid uuid;
begin
  select id into shop_uuid
  from public.shops
  where slug = 'default';

  insert into public.queue_entries (shop_id, full_name, device_token_hash, status)
  values (shop_uuid, 'Transition Invalid Test', 'hash-transition-invalid', 'pending')
  returning id into entry_uuid;

  -- invalid: pending -> serving (must fail)
  begin
    update public.queue_entries
    set status = 'serving'
    where id = entry_uuid;

    raise exception 'expected pending->serving to fail';
  exception
    when others then
      if position('invalid_queue_transition:pending->serving' in sqlerrm) = 0 then
        raise;
      end if;
  end;

  -- valid: pending -> approved
  update public.queue_entries
  set status = 'approved'
  where id = entry_uuid;

  -- valid: approved -> completed (barber direct complete)
  update public.queue_entries
  set status = 'completed'
  where id = entry_uuid;

  -- invalid: completed -> serving (forward-only)
  begin
    update public.queue_entries
    set status = 'serving'
    where id = entry_uuid;

    raise exception 'expected completed->serving to fail';
  exception
    when others then
      if position('invalid_queue_transition:completed->serving' in sqlerrm) = 0 then
        raise;
      end if;
  end;
end;
$$;

rollback;
