-- Customer foundation migration.
-- Additive only: preserves existing tables, rows, and Merchant-facing columns.

ALTER TABLE public.surplus_foods
    ADD COLUMN IF NOT EXISTS package_category varchar(50),
    ADD COLUMN IF NOT EXISTS estimated_portions integer,
    ADD COLUMN IF NOT EXISTS allergen_info text;

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS payment_deadline timestamp without time zone,
    ADD COLUMN IF NOT EXISTS pickup_deadline timestamp without time zone,
    ADD COLUMN IF NOT EXISTS picked_up_at timestamp without time zone,
    ADD COLUMN IF NOT EXISTS cancelled_at timestamp without time zone,
    ADD COLUMN IF NOT EXISTS cancellation_reason text;

ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS package_name_snapshot varchar(255),
    ADD COLUMN IF NOT EXISTS package_category_snapshot varchar(50),
    ADD COLUMN IF NOT EXISTS unit_price_snapshot integer,
    ADD COLUMN IF NOT EXISTS original_price_snapshot integer;

ALTER TABLE public.payments
    ADD COLUMN IF NOT EXISTS payment_provider varchar(50),
    ADD COLUMN IF NOT EXISTS provider_transaction_id varchar(255),
    ADD COLUMN IF NOT EXISTS provider_reference varchar(255),
    ADD COLUMN IF NOT EXISTS payment_deadline timestamp without time zone,
    ADD COLUMN IF NOT EXISTS failed_at timestamp without time zone,
    ADD COLUMN IF NOT EXISTS expired_at timestamp without time zone,
    ADD COLUMN IF NOT EXISTS refunded_at timestamp without time zone;

CREATE INDEX IF NOT EXISTS idx_surplus_foods_package_category
    ON public.surplus_foods (package_category);

CREATE INDEX IF NOT EXISTS idx_orders_user_status_order_time
    ON public.orders (user_id, status, order_time DESC);

CREATE INDEX IF NOT EXISTS idx_orders_payment_deadline
    ON public.orders (payment_deadline)
    WHERE status = 'pending_payment';

CREATE INDEX IF NOT EXISTS idx_payments_provider_transaction
    ON public.payments (payment_provider, provider_transaction_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
    ON public.order_items (order_id);

-- Existing seed data contains duplicate reviews for the same order/package.
-- A unique review constraint is intentionally deferred until those records are reconciled.
