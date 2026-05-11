-- profiles.role is scalar text; restore role helpers after driver_earnings migration.

create or replace function public.current_role()
returns text
language sql
stable
as $$
  select role
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;

create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
as $$
  select role = role_name
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;
