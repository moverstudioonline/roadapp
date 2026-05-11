-- profiles.role is text[] in production; keep RLS helpers compatible with scalar checks.

create or replace function public.current_role()
returns text
language sql
stable
as $$
  select coalesce(role[1], null::text)
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;

create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role_name = any(role)
  );
$$;
