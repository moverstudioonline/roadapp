-- Store whether location updates come from the native app or the web client.

update public.drivers
set location_source = 'web'
where location_source = 'desktop';

update public.drivers
set location_source = 'app'
where location_source = 'mobile';

alter table public.drivers
  drop constraint if exists drivers_location_source_check;

alter table public.drivers
  add constraint drivers_location_source_check
  check (location_source is null or location_source in ('app', 'web'));
