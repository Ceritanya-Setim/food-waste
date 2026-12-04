-- Rollback only when no active Midtrans payment attempts depend on these fields.

DROP INDEX IF EXISTS public.idx_payments_provider_reference_unique;

ALTER TABLE public.payments
    DROP COLUMN IF EXISTS payment_url,
    DROP COLUMN IF EXISTS payment_token;
