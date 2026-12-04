# Customer Backend Foundation

This document covers the Customer-only backend changes introduced on `feat/customer-backend-foundation`.

## Database migration

The migration is additive and does not rebuild existing tables or modify Merchant-facing columns.

Run from the `Back-End` directory against the target PostgreSQL database:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/001_customer_foundation.up.sql
```

Rollback (only if the new columns are not yet used by application data):

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/001_customer_foundation.down.sql
```

Do not run the rollback after Customer package metadata or order lifecycle data has been populated unless that data is intentionally being discarded.

## Customer API changes

- `GET /surplus-food` now returns only active, non-expired packages with remaining stock. `category` filters `surplus_foods.package_category`; `business_category` is returned separately. The legacy `category` response field remains as an alias for the business category.
- `GET /surplus-food/:id` now includes package category, estimated portions, allergen information, and the complete pickup address and pickup window.
- `POST /customer/order/` creates an order in `pending_payment`, reserves stock inside a database transaction, snapshots package name/category/price, and sets a 15-minute payment deadline. All packages must belong to one Merchant location and share an overlapping pickup window.
- A background worker expires unpaid `pending_payment` orders and restores their reserved stock.
- `GET /customer/order/:id` returns an order detail only to its owning Customer, including pickup information and item snapshots.
- `POST /customer/order/:id/items/:itemId/review` accepts a rating from 1 to 5 only after the order status is `picked_up`.
- Customer impact and completed-order summary metrics count `picked_up`, not the legacy `completed` status.

## Deliberately deferred

- A concrete payment provider has not been selected. The payment schema is prepared for Midtrans or Xendit, but payment token creation, webhook signature verification, refunds, and payment reconciliation are not enabled yet. Do not treat `pending_payment` as a paid order.
- Merchant-side pickup confirmation is not implemented. The review endpoint remains unavailable until an authorized existing/future process changes an order to `picked_up`.
- Merchant frontend, Merchant routes/controllers/services, and Merchant package create/update flows are intentionally unchanged. Therefore new package metadata remains nullable until Merchant-side data entry is discussed and approved.
- Existing seed rows include duplicate reviews, so a unique review constraint is deferred until legacy data is reconciled.

## Compatibility notes

Existing singular Customer order routes and legacy order status values remain available. The legacy `completed` status is retained in the model for old records but is not considered proof of pickup for impact or review eligibility.
