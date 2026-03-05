alter table public.shops
  add column if not exists auto_approve_remote boolean not null default false,
  add column if not exists local_join_auto_approve boolean not null default true;

do $$
begin
  create type public.join_source as enum ('remote', 'local');
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter table public.queue_entries
    add column if not exists join_source public.join_source not null default 'remote';
exception
  when duplicate_object then null;
end;
$$;

create unique index if not exists uq_queue_entries_active_per_device
  on public.queue_entries (shop_id, device_token_hash)
  where status in ('pending', 'approved', 'serving');

create or replace function public.join_queue(
  p_shop_slug text,
  p_full_name text,
  p_device_token text,
  p_join_source public.join_source default 'remote'
)
returns public.queue_entries
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shop public.shops;
  v_hash text;
  v_existing public.queue_entries;
  v_status public.queue_status;
  v_out public.queue_entries;
begin
  if coalesce(length(trim(p_full_name)), 0) = 0 then
    raise exception using errcode = 'P0001', message = 'invalid_full_name';
  end if;

  if coalesce(length(trim(p_device_token)), 0) < 12 then
    raise exception using errcode = 'P0001', message = 'invalid_device_token';
  end if;

  select *
  into v_shop
  from public.shops
  where slug = p_shop_slug;

  if not found then
    raise exception using errcode = 'P0001', message = 'shop_not_found';
  end if;

  v_hash := encode(extensions.digest(trim(p_device_token), 'sha256'), 'hex');

  select *
  into v_existing
  from public.queue_entries qe
  where qe.shop_id = v_shop.id
    and qe.device_token_hash = v_hash
    and qe.status in ('pending', 'approved', 'serving')
  order by qe.created_at desc
  limit 1
  for update;

  if found then
    update public.queue_entries
    set full_name = p_full_name
    where id = v_existing.id
    returning * into v_out;

    return v_out;
  end if;

  v_status := case
    when p_join_source = 'local' and v_shop.local_join_auto_approve then 'approved'
    when p_join_source = 'remote' and v_shop.auto_approve_remote then 'approved'
    else 'pending'
  end;

  insert into public.queue_entries (
    shop_id,
    full_name,
    device_token_hash,
    status,
    approved_at,
    join_source
  )
  values (
    v_shop.id,
    p_full_name,
    v_hash,
    v_status,
    case when v_status = 'approved' then now() else null end,
    p_join_source
  )
  returning * into v_out;

  return v_out;
end;
$$;

create or replace function public.get_active_entry(
  p_shop_slug text,
  p_device_token text
)
returns public.queue_entries
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shop_id uuid;
  v_hash text;
  v_entry public.queue_entries;
begin
  if coalesce(length(trim(p_device_token)), 0) < 12 then
    raise exception using errcode = 'P0001', message = 'invalid_device_token';
  end if;

  select id
  into v_shop_id
  from public.shops
  where slug = p_shop_slug;

  if not found then
    raise exception using errcode = 'P0001', message = 'shop_not_found';
  end if;

  v_hash := encode(extensions.digest(trim(p_device_token), 'sha256'), 'hex');

  select *
  into v_entry
  from public.queue_entries qe
  where qe.shop_id = v_shop_id
    and qe.device_token_hash = v_hash
    and qe.status in ('pending', 'approved', 'serving')
  order by qe.created_at desc
  limit 1;

  return v_entry;
end;
$$;

grant execute on function public.join_queue(text, text, text, public.join_source) to anon, authenticated;
grant execute on function public.get_active_entry(text, text) to anon, authenticated;
