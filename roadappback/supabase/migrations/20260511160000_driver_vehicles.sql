-- Driver fleet vehicles and active vehicle selection.

alter table public.vehicles
  add column if not exists brand text,
  add column if not exists capacity_kg numeric;

alter table public.drivers
  add column if not exists active_vehicle_id uuid references public.vehicles(id) on delete set null;

update public.vehicles
set brand = type
where brand is null
  and type is not null;

alter table public.vehicles enable row level security;

drop policy if exists "vehicles_select_own_or_ops" on public.vehicles;
drop policy if exists "vehicles_insert_own" on public.vehicles;
drop policy if exists "vehicles_update_own_or_ops" on public.vehicles;

create policy "vehicles_select_own_or_ops"
on public.vehicles for select
using (
  public.current_role() in ('dispatcher', 'admin')
  or exists (
    select 1
    from public.drivers d
    where d.id = driver_id
      and (
        d.user_id::text = auth.uid()::text
        or d.id::text = auth.uid()::text
      )
  )
);

create policy "vehicles_insert_own"
on public.vehicles for insert
with check (
  exists (
    select 1
    from public.drivers d
    where d.id = driver_id
      and (
        d.user_id::text = auth.uid()::text
        or d.id::text = auth.uid()::text
      )
  )
);

create policy "vehicles_update_own_or_ops"
on public.vehicles for update
using (
  public.current_role() in ('dispatcher', 'admin')
  or exists (
    select 1
    from public.drivers d
    where d.id = driver_id
      and (
        d.user_id::text = auth.uid()::text
        or d.id::text = auth.uid()::text
      )
  )
)
with check (
  public.current_role() in ('dispatcher', 'admin')
  or exists (
    select 1
    from public.drivers d
    where d.id = driver_id
      and (
        d.user_id::text = auth.uid()::text
        or d.id::text = auth.uid()::text
      )
  )
);
