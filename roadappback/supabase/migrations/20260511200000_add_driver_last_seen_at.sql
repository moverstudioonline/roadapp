-- Ensure driver location timestamps exist for web/mobile location sync.

alter table public.drivers
  add column if not exists last_seen_at timestamptz;
