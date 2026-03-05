create or replace function public.is_valid_queue_transition(
  from_status public.queue_status,
  to_status public.queue_status
)
returns boolean
language sql
immutable
as $$
  select case
    when from_status = to_status then true
    when from_status = 'pending' and to_status = 'approved' then true
    when from_status = 'approved' and to_status in ('serving', 'completed') then true
    when from_status = 'serving' and to_status = 'completed' then true
    else false
  end;
$$;

create or replace function public.enforce_queue_transition()
returns trigger
language plpgsql
as $$
begin
  if old.status is distinct from new.status then
    if not public.is_valid_queue_transition(old.status, new.status) then
      raise exception using
        errcode = 'P0001',
        message = format('invalid_queue_transition:%s->%s', old.status, new.status);
    end if;

    if new.status = 'approved' and new.approved_at is null then
      new.approved_at = now();
    end if;

    if new.status = 'serving' and new.serving_at is null then
      new.serving_at = now();
    end if;

    if new.status = 'completed' and new.completed_at is null then
      new.completed_at = now();
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_queue_entries_enforce_transition on public.queue_entries;
create trigger trg_queue_entries_enforce_transition
before update on public.queue_entries
for each row execute function public.enforce_queue_transition();
