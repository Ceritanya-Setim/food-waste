-- Midtrans Snap fields for Customer payments.
-- Safe additive migration; no existing payment records are deleted or rewritten.

ALTER TABLE public.payments
    ADD COLUMN IF NOT EXISTS payment_token text,
    ADD COLUMN IF NOT EXISTS payment_url text;

CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_provider_reference_unique
    ON public.payments (payment_provider, provider_reference)
    WHERE payment_provider IS NOT NULL AND provider_reference IS NOT NULL;
