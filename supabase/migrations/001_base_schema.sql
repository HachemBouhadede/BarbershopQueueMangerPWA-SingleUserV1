create extension if not exists pgcrypto;

create type public.queue_status as enum ('pending', 'approved', 'serving', 'completed');

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  shop_id uuid not null references public.shops (id) on delete restrict,
  role text not null default 'staff' check (role in ('owner', 'staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, shop_id)
);

create table if not exists public.queue_entries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete restrict,
  full_name text not null,
  device_token_hash text not null,
  status public.queue_status not null default 'pending',
  approved_at timestamptz,
  serving_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint queue_entries_completed_requires_timestamp
    check ((status <> 'completed') or (completed_at is not null))
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  queue_entry_id uuid references public.queue_entries (id) on delete set null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.analytics_daily (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  day date not null,
  joined_count integer not null default 0,
  served_count integer not null default 0,
  avg_wait_seconds integer,
  created_at timestamptz not null default now(),
  unique (shop_id, day)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_queue_entries_set_updated_at on public.queue_entries;
create trigger trg_queue_entries_set_updated_at
before update on public.queue_entries
for each row execute function public.set_updated_at();

insert into public.shops (slug, name)
values ('default', 'MohammedHechachi Booking')
on conflict (slug) do update set name = excluded.name;
