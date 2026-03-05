create index if not exists idx_admin_users_shop_id
  on public.admin_users (shop_id);

create index if not exists idx_queue_entries_shop_status_created
  on public.queue_entries (shop_id, status, created_at);

create index if not exists idx_queue_entries_active_public
  on public.queue_entries (shop_id, created_at)
  where status in ('approved', 'serving');

create index if not exists idx_queue_entries_pending_admin
  on public.queue_entries (shop_id, created_at)
  where status = 'pending';

create index if not exists idx_queue_entries_device_token_hash
  on public.queue_entries (device_token_hash);

create index if not exists idx_push_subscriptions_shop_id
  on public.push_subscriptions (shop_id);

create index if not exists idx_push_subscriptions_queue_entry_id
  on public.push_subscriptions (queue_entry_id);

create index if not exists idx_analytics_daily_shop_day
  on public.analytics_daily (shop_id, day);
