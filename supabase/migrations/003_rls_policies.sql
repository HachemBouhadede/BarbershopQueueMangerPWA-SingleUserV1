alter table public.shops enable row level security;
alter table public.admin_users enable row level security;
alter table public.queue_entries enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.analytics_daily enable row level security;

create or replace function public.is_admin_of_shop(target_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
      and au.shop_id = target_shop_id
      and au.is_active = true
  );
$$;

grant execute on function public.is_admin_of_shop(uuid) to anon, authenticated;

-- shops
create policy shops_public_read
  on public.shops
  for select
  to anon, authenticated
  using (true);

create policy shops_admin_update
  on public.shops
  for update
  to authenticated
  using (public.is_admin_of_shop(id))
  with check (public.is_admin_of_shop(id));

-- admin_users
create policy admin_users_self_read
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- queue_entries
create policy queue_entries_public_read_active
  on public.queue_entries
  for select
  to anon, authenticated
  using (status in ('approved', 'serving'));

create policy queue_entries_admin_insert
  on public.queue_entries
  for insert
  to authenticated
  with check (public.is_admin_of_shop(shop_id));

create policy queue_entries_admin_read_all
  on public.queue_entries
  for select
  to authenticated
  using (public.is_admin_of_shop(shop_id));

create policy queue_entries_admin_update
  on public.queue_entries
  for update
  to authenticated
  using (public.is_admin_of_shop(shop_id))
  with check (public.is_admin_of_shop(shop_id));

create policy queue_entries_admin_delete
  on public.queue_entries
  for delete
  to authenticated
  using (public.is_admin_of_shop(shop_id));

-- push_subscriptions
create policy push_subscriptions_admin_read
  on public.push_subscriptions
  for select
  to authenticated
  using (public.is_admin_of_shop(shop_id));

create policy push_subscriptions_public_insert
  on public.push_subscriptions
  for insert
  to anon, authenticated
  with check (true);

create policy push_subscriptions_admin_update
  on public.push_subscriptions
  for update
  to authenticated
  using (public.is_admin_of_shop(shop_id))
  with check (public.is_admin_of_shop(shop_id));

create policy push_subscriptions_admin_delete
  on public.push_subscriptions
  for delete
  to authenticated
  using (public.is_admin_of_shop(shop_id));

-- analytics_daily
create policy analytics_daily_admin_read
  on public.analytics_daily
  for select
  to authenticated
  using (public.is_admin_of_shop(shop_id));

create policy analytics_daily_admin_write
  on public.analytics_daily
  for all
  to authenticated
  using (public.is_admin_of_shop(shop_id))
  with check (public.is_admin_of_shop(shop_id));
