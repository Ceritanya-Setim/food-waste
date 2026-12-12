-- Rollback for Customer foundation migration.
-- This removes only the columns and indexes introduced by 001_customer_foundation.up.sql.

DROP INDEX IF EXISTS public.idx_payments_provider_transaction;
DROP INDEX IF EXISTS public.idx_orders_payment_deadline;
DROP INDEX IF EXISTS public.idx_orders_user_status_order_time;
DROP INDEX IF EXISTS public.idx_surplus_foods_package_category;
DROP INDEX IF EXISTS public.idx_order_items_order_id;

ALTER TABLE public.payments
    DROP COLUMN IF EXISTS refunded_at,
    DROP COLUMN IF EXISTS expired_at,
    DROP COLUMN IF EXISTS failed_at,
    DROP COLUMN IF EXISTS payment_deadline,
    DROP COLUMN IF EXISTS provider_reference,
    DROP COLUMN IF EXISTS provider_transaction_id,
    DROP COLUMN IF EXISTS payment_provider;

ALTER TABLE public.order_items
    DROP COLUMN IF EXISTS original_price_snapshot,
    DROP COLUMN IF EXISTS unit_price_snapshot,
    DROP COLUMN IF EXISTS package_category_snapshot,
    DROP COLUMN IF EXISTS package_name_snapshot;

ALTER TABLE public.orders
    DROP COLUMN IF EXISTS cancellation_reason,
    DROP COLUMN IF EXISTS cancelled_at,
    DROP COLUMN IF EXISTS picked_up_at,
    DROP COLUMN IF EXISTS pickup_deadline,
    DROP COLUMN IF EXISTS payment_deadline;

ALTER TABLE public.surplus_foods
    DROP COLUMN IF EXISTS allergen_info,
    DROP COLUMN IF EXISTS estimated_portions,
    DROP COLUMN IF EXISTS package_category;
