-- Add completed_at column and update order statuses
-- Migration to support accepted and in_progress statuses

-- Step 1: Drop the existing check constraint on status
alter table public.orders 
drop constraint if exists orders_status_check;

-- Step 2: Add completed_at column if it doesn't exist
alter table public.orders 
add column if not exists completed_at timestamptz;

-- Step 3: Re-add the status check with new statuses
alter table public.orders 
add constraint orders_status_check 
check (status in ('new', 'assigned', 'accepted', 'in_progress', 'on_route', 'arrived', 'completed', 'cancelled'));

-- Step 4: Add max_load_capacity to drivers if missing (for vehicle capacity checks)
alter table public.drivers
add column if not exists max_load_capacity numeric;

-- Step 5: Add vehicle_weight_kg column to orders if missing
alter table public.orders
add column if not exists vehicle_weight_kg numeric;
