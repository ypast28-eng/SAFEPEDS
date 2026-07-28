-- PEDSAFE Premium — ensure Stripe subscription tables and policies exist

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_price_id text,
  status text not null default 'inactive',
  cancel_at_period_end boolean not null default false,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions
  add column if not exists user_id uuid,
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  add column if not exists stripe_price_id text,
  add column if not exists status text,
  add column if not exists cancel_at_period_end boolean,
  add column if not exists current_period_start timestamptz,
  add column if not exists current_period_end timestamptz,
  add column if not exists created_at timestamptz,
  add column if not exists updated_at timestamptz;

update public.subscriptions
set
  status = coalesce(status, 'inactive'),
  cancel_at_period_end = coalesce(cancel_at_period_end, false),
  created_at = coalesce(created_at, now()),
  updated_at = coalesce(updated_at, now());

alter table public.subscriptions
  alter column status set default 'inactive',
  alter column status set not null,
  alter column cancel_at_period_end set default false,
  alter column cancel_at_period_end set not null,
  alter column created_at set default now(),
  alter column created_at set not null,
  alter column updated_at set default now(),
  alter column updated_at set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'subscriptions_user_id_fkey'
      and conrelid = 'public.subscriptions'::regclass
  ) then
    alter table public.subscriptions
      add constraint subscriptions_user_id_fkey
      foreign key (user_id)
      references auth.users(id)
      on delete cascade;
  end if;
end $$;

create unique index if not exists subscriptions_user_id_key
  on public.subscriptions(user_id);

create unique index if not exists subscriptions_stripe_customer_id_key
  on public.subscriptions(stripe_customer_id)
  where stripe_customer_id is not null;

create unique index if not exists subscriptions_stripe_subscription_id_key
  on public.subscriptions(stripe_subscription_id)
  where stripe_subscription_id is not null;

create index if not exists subscriptions_stripe_customer_id_idx
  on public.subscriptions(stripe_customer_id);

create index if not exists subscriptions_stripe_subscription_id_idx
  on public.subscriptions(stripe_subscription_id);

drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

drop policy if exists "Users can view their own subscription" on public.subscriptions;
create policy "Users can view their own subscription"
  on public.subscriptions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Service role can manage subscriptions" on public.subscriptions;
create policy "Service role can manage subscriptions"
  on public.subscriptions
  for all
  to service_role
  using (true)
  with check (true);

create table if not exists public.stripe_webhook_events (
  stripe_event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

alter table public.stripe_webhook_events
  add column if not exists stripe_event_id text,
  add column if not exists event_type text,
  add column if not exists processed_at timestamptz;

update public.stripe_webhook_events
set
  event_type = coalesce(event_type, 'unknown'),
  processed_at = coalesce(processed_at, now());

alter table public.stripe_webhook_events
  alter column event_type set not null,
  alter column processed_at set default now(),
  alter column processed_at set not null;

alter table public.stripe_webhook_events enable row level security;

drop policy if exists "Service role can manage webhook events" on public.stripe_webhook_events;
create policy "Service role can manage webhook events"
  on public.stripe_webhook_events
  for all
  to service_role
  using (true)
  with check (true);
