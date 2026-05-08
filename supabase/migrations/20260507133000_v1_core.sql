-- v1 core schema for road assistance MVP
-- Extensions
create extension if not exists pgcrypto;

-- Profiles linked to Supabase auth users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'driver', 'dispatcher', 'admin')),
  phone text unique not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.service_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.drivers (
  id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'offline' check (status in ('offline', 'online', 'busy')),
  current_lat numeric,
  current_lng numeric,
  last_seen_at timestamptz,
  service_area_id uuid references public.service_areas(id),
  created_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  plate text not null unique,
  type text not null,
  capacity text,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  driver_id uuid references public.drivers(id),
  dispatcher_id uuid references public.profiles(id),
  status text not null default 'new' check (status in ('new', 'assigned', 'on_route', 'arrived', 'completed', 'cancelled')),
  pickup_address text not null,
  pickup_lat numeric not null,
  pickup_lng numeric not null,
  dropoff_address text,
  notes text,
  photo_url text,
  phone text,
  auto_detected_lat numeric,
  auto_detected_lng numeric,
  location_manually_adjusted boolean default false,
  vehicle_weight_tons numeric,
  eta_minutes integer,
  price_estimate numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id),
  channel text not null check (channel in ('viber', 'sms')),
  template_key text not null,
  status text not null check (status in ('queued', 'sent', 'failed')),
  provider_message_id text,
  failure_reason text,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.drivers enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.notifications enable row level security;

-- Helper function for role checks
create or replace function public.current_role()
returns text
language sql
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- profiles policies
create policy "profiles_select_own"
on public.profiles for select
using (id = auth.uid() or public.current_role() in ('dispatcher', 'admin'));

create policy "profiles_update_own"
on public.profiles for update
using (id = auth.uid() or public.current_role() in ('dispatcher', 'admin'))
with check (id = auth.uid() or public.current_role() in ('dispatcher', 'admin'));

-- drivers policies
create policy "drivers_select_all_for_ops"
on public.drivers for select
using (public.current_role() in ('dispatcher', 'admin') or id = auth.uid());

create policy "drivers_update_self_or_ops"
on public.drivers for update
using (id = auth.uid() or public.current_role() in ('dispatcher', 'admin'))
with check (id = auth.uid() or public.current_role() in ('dispatcher', 'admin'));

-- orders policies
create policy "orders_select_scoped"
on public.orders for select
using (
  customer_id = auth.uid()
  or driver_id = auth.uid()
  or public.current_role() in ('dispatcher', 'admin')
);

create policy "orders_insert_customer_dispatcher_admin"
on public.orders for insert
with check (
  customer_id = auth.uid()
  or public.current_role() in ('dispatcher', 'admin')
);

create policy "orders_update_driver_dispatcher_admin"
on public.orders for update
using (
  driver_id = auth.uid()
  or public.current_role() in ('dispatcher', 'admin')
)
with check (
  driver_id = auth.uid()
  or public.current_role() in ('dispatcher', 'admin')
);

-- order_events policies
create policy "order_events_select_if_order_visible"
on public.order_events for select
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_id
      and (
        o.customer_id = auth.uid()
        or o.driver_id = auth.uid()
        or public.current_role() in ('dispatcher', 'admin')
      )
  )
);

create policy "order_events_insert_if_order_editable"
on public.order_events for insert
with check (
  exists (
    select 1
    from public.orders o
    where o.id = order_id
      and (
        o.driver_id = auth.uid()
        or o.customer_id = auth.uid()
        or public.current_role() in ('dispatcher', 'admin')
      )
  )
);

-- notifications policies
create policy "notifications_select_ops_only"
on public.notifications for select
using (public.current_role() in ('dispatcher', 'admin'));

create policy "notifications_insert_ops_only"
on public.notifications for insert
with check (public.current_role() in ('dispatcher', 'admin'));
