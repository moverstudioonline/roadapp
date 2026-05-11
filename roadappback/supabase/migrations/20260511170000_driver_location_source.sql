-- Track whether driver location updates come from desktop or mobile clients.

alter table public.drivers
  add column if not exists location_source text;

alter table public.drivers
  drop constraint if exists drivers_location_source_check;

alter table public.drivers
  add constraint drivers_location_source_check
  check (location_source is null or location_source in ('desktop', 'mobile'));
