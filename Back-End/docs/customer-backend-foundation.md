# Customer Backend Foundation

This document covers the Customer-only backend changes introduced on `feat/customer-backend-foundation` and the Midtrans Snap integration on `feat/customer-midtrans-payment`.

## Database migrations

Run migrations in order from the `Back-End` directory against the target PostgreSQL database:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/001_customer_foundation.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/002_customer_midtrans_payment.up.sql
```

Rollback only when the new columns are not in use and no payment attempt depends on them:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/002_customer_midtrans_payment.down.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/001_customer_foundation.down.sql
```

Do not run rollback after Customer package metadata, order lifecycle, or payment data has been populated unless that data is intentionally being discarded.

For an initialized development database, apply `database/customer_functional_test_seed.sql` to refresh only the sample package dates and prices. The same seed update is included in `database/DB.sql` for a fresh database. Seed timestamps are stored as UTC so the UI displays the intended pickup hours in Jakarta. Do not apply test seed data to production.

## Customer API changes

- `GET /customer/me` and `PUT /customer/me` read and update the authenticated Customer's profile. Profile image uploads are limited to 5 MB and JPG, JPEG, PNG, or WEBP.
- `DELETE /customer/me` anonymizes profile fields and soft-deletes the account while preserving order/payment history. It returns `409 Conflict` while the Customer has an unpaid, paid-but-not-picked-up, refund-pending, or legacy pending order; the original email becomes available for registration again. This does not delete transaction data retained by Midtrans.
- `GET /surplus-food` returns active, non-expired packages with remaining stock. `category` filters `surplus_foods.package_category`; business category remains separate.
- `GET /surplus-food/:id` includes package category, estimated portions, allergen information, and complete pickup address and pickup window.
- `POST /customer/order/` creates a `pending_payment` order, reserves stock inside a database transaction, snapshots package name/category/prices, and sets a 15-minute payment deadline. All packages must belong to one Merchant location and share an overlapping pickup window.
- `POST /customer/order/:id/payment` creates a Midtrans Snap transaction for an order owned by the authenticated Customer.
- `GET /customer/order/:id/payment` returns the latest payment attempt for that Customer's order.
- `POST /payments/midtrans/webhook` receives provider notifications and verifies the transaction by querying Midtrans with the server key before changing local state.
- A background worker expires unpaid `pending_payment` orders and restores reserved stock.
- `GET /customer/order/:id` returns order details only to its owning Customer.
- `POST /customer/order/:id/items/:itemId/review` accepts a rating from 1 to 5 only after the order status is `picked_up`.
- Impact metrics are scoped to the authenticated Customer and count `picked_up`, not legacy `completed`.
- `GET /merchant/notif` returns the Merchant's orders without exposing customer pickup codes. `POST /merchant/orders/:id/pickup` confirms a `ready_for_pickup` order only when the Merchant owns its location and the Customer-provided pickup code matches. Successful confirmation records `picked_up_at` and changes the order to `picked_up`.
- Merchant dashboard revenue, sold quantity, and discount metrics include paid/ready/picked-up orders and exclude unpaid or cancelled orders.

## Midtrans configuration

Set these environment variables in the backend runtime; never commit credentials:

- `MIDTRANS_SERVER_KEY`: server key from the Midtrans dashboard.
- `MIDTRANS_ENVIRONMENT`: `sandbox` (default) or `production`.

Configure the Midtrans notification URL to:

```
https://YOUR_BACKEND_HOST/payments/midtrans/webhook
```

The backend returns the Snap token and redirect URL to the authenticated Customer. The frontend must use the token only to launch the provider checkout; it must never mark an order paid based on browser callbacks. The webhook service queries Midtrans status using the server key and compares the paid amount with the database order total.

## Deliberately deferred

- Merchant package create/update workflows and package metadata entry are outside this integration. New package metadata remains nullable until Merchant-side data entry is discussed and approved.
- Refund initiation and automated reconciliation are not enabled. A late successful payment after stock reservation expiry is moved to `refund_pending` for manual reconciliation.
- Existing seed rows include duplicate reviews, so a unique review constraint is deferred until legacy data is reconciled.

## Compatibility notes

Existing singular Customer order routes and legacy order status values remain available. The legacy `completed` status is retained for old records but is not proof of pickup for impact or review eligibility.
