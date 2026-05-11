-- Add driver earnings/history table for tracking completed orders and payments

-- Ensure current_role() function exists (in case v1_core wasn't run)
CREATE OR REPLACE FUNCTION public.current_role()
RETURNS text[]
LANGUAGE sql
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Helper function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(role_name text)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT role_name = ANY(role) FROM public.profiles WHERE id = auth.uid();
$$;

-- Table to store driver earnings and order history
CREATE TABLE IF NOT EXISTS public.driver_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES public.drivers(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_driver_earnings_driver_id ON public.driver_earnings(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_earnings_order_id ON public.driver_earnings(order_id);
CREATE INDEX IF NOT EXISTS idx_driver_earnings_status ON public.driver_earnings(status);

-- Add balance column to drivers table for quick access to current balance
ALTER TABLE public.drivers
ADD COLUMN IF NOT EXISTS balance NUMERIC DEFAULT 0;

-- Function to calculate driver balance
CREATE OR REPLACE FUNCTION public.calculate_driver_balance(driver_uuid UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  total_earnings NUMERIC;
BEGIN
  SELECT COALESCE(SUM(amount), 0)
  INTO total_earnings
  FROM public.driver_earnings
  WHERE driver_id = driver_uuid AND status != 'cancelled';
  
  RETURN total_earnings;
END;
$$;

-- Function to add earning when order is completed
CREATE OR REPLACE FUNCTION public.add_driver_earning_on_complete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Only process when status changes to completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Insert earning record if not already exists
    INSERT INTO public.driver_earnings (driver_id, order_id, amount, status, completed_at)
    VALUES (
      NEW.driver_id,
      NEW.id,
      COALESCE(NEW.price_estimate, 0),
      'pending',
      NEW.completed_at
    )
    ON CONFLICT DO NOTHING;
    
    -- Update driver balance
    UPDATE public.drivers
    SET balance = public.calculate_driver_balance(NEW.driver_id)
    WHERE id = NEW.driver_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS trg_add_driver_earning_on_complete ON public.orders;

CREATE TRIGGER trg_add_driver_earning_on_complete
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW
  WHEN (NEW.status = 'completed')
  EXECUTE FUNCTION public.add_driver_earning_on_complete();

-- RLS policies for driver_earnings
ALTER TABLE public.driver_earnings ENABLE ROW LEVEL SECURITY;

-- Drivers can see their own earnings
CREATE POLICY "driver_earnings_select_own"
ON public.driver_earnings FOR SELECT
USING (driver_id = auth.uid() OR public.current_role() IN ('dispatcher', 'admin'));

-- Only dispatcher/admin can insert/update earnings
CREATE POLICY "driver_earnings_insert_ops"
ON public.driver_earnings FOR INSERT
WITH CHECK (public.current_role() IN ('dispatcher', 'admin'));

CREATE POLICY "driver_earnings_update_ops"
ON public.driver_earnings FOR UPDATE
USING (public.current_role() IN ('dispatcher', 'admin'))
WITH CHECK (public.current_role() IN ('dispatcher', 'admin'));

-- Add unique constraint to prevent duplicate earnings per order
ALTER TABLE public.driver_earnings
ADD CONSTRAINT unique_driver_earning_per_order UNIQUE (order_id);
