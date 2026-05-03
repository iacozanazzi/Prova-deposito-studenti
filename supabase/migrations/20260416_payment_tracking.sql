-- Payment tracking fields for orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS payment_method TEXT NULL CHECK (payment_method IN ('cash','bank_transfer','paypal','satispay','other')),
  ADD COLUMN IF NOT EXISTS payment_notes TEXT NULL,
  ADD COLUMN IF NOT EXISTS paid_by UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'payment_fields_consistent'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT payment_fields_consistent CHECK (
        (paid_at IS NULL) = (payment_method IS NULL)
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_paid_at ON public.orders(paid_at) WHERE paid_at IS NOT NULL;
