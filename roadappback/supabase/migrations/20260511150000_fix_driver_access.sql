-- Align driver RLS with user_id-linked driver rows used by mobile/web clients.
-- user_id may already exist as text in production; compare via text casts.

alter table public.drivers
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists full_name text,
  add column if not exists phone_number text,
  add column if not exists vehicle_type text;

drop policy if exists "drivers_select_all_for_ops" on public.drivers;
drop policy if exists "drivers_update_self_or_ops" on public.drivers;
drop policy if exists "drivers_select_self_or_ops" on public.drivers;

create policy "drivers_select_self_or_ops"
on public.drivers for select
using (
  public.current_role() in ('dispatcher', 'admin')
  or user_id::text = auth.uid()::text
  or id = auth.uid()
);

create policy "drivers_update_self_or_ops"
on public.drivers for update
using (
  public.current_role() in ('dispatcher', 'admin')
  or user_id::text = auth.uid()::text
  or id = auth.uid()
)
with check (
  public.current_role() in ('dispatcher', 'admin')
  or user_id::text = auth.uid()::text
  or id = auth.uid()
);

drop policy if exists "orders_select_scoped" on public.orders;
drop policy if exists "orders_update_driver_dispatcher_admin" on public.orders;

create policy "orders_select_scoped"
on public.orders for select
using (
  customer_id = auth.uid()
  or driver_id in (
    select d.id
    from public.drivers d
    where d.user_id::text = auth.uid()::text or d.id = auth.uid()
  )
  or public.current_role() in ('dispatcher', 'admin')
);

create policy "orders_update_driver_dispatcher_admin"
on public.orders for update
using (
  driver_id in (
    select d.id
    from public.drivers d
    where d.user_id::text = auth.uid()::text or d.id = auth.uid()
  )
  or public.current_role() in ('dispatcher', 'admin')
)
with check (
  driver_id in (
    select d.id
    from public.drivers d
    where d.user_id::text = auth.uid()::text or d.id = auth.uid()
  )
  or public.current_role() in ('dispatcher', 'admin')
);
