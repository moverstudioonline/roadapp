-- Enable Supabase Realtime for live order and driver updates.

alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.drivers;
