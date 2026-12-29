# Data dictionary

The authoritative DDL is `backend/model.sql`. Facts are rebuilt from original source CSVs; no orders, amounts or outcomes are generated. All Olist identifiers are anonymised text keys. Nullable fields remain null unless an explicit aggregation rule below says otherwise.

## Warehouse grains

| Table | Grain / primary key | Meaning |
|---|---|---|
| `dim_customer` | One row per `customer_id` | Source order-specific customer record; `customer_unique_id` links repeat purchasers |
| `dim_merchant` | One row per `merchant_id` | Original `seller_id`, renamed for product terminology |
| `dim_product` | One row per `product_id` | Product and optional category translation |
| `fact_item` | One row per `(order_id,item_number)` | Original order-item sequence; each row represents an item unit |
| `fact_order` | One row per `order_id` | All orders, with independently aggregated basket/payments and selected review |
| `fact_merchant_order` | One row per `(order_id,merchant_id)` | A merchant's contribution to an order |

## Dimension fields

| Table / fields | SQL type | Definition / source |
|---|---|---|
| `dim_customer.customer_id` | text PK | Original customers.customer_id |
| `dim_customer.customer_unique_id` | text | Repeat-purchase identity; indexed; required by quality gate |
| `dim_customer.city`, `.state` | text | Original customer city and Brazilian state; not used as merchant-state filters |
| `dim_merchant.merchant_id` | text PK | Original sellers.seller_id |
| `dim_merchant.city`, `.state` | text | Original seller city and state; required by quality gate; city spelling is preserved |
| `dim_product.product_id` | text PK | Original products.product_id |
| `dim_product.category_pt` | text nullable | Original Portuguese product category |
| `dim_product.category_en` | text nullable | Translation joined on unique category name; no invented fallback |

## Item and merchant-order fields

| Table / fields | SQL type | Definition |
|---|---|---|
| `fact_item.order_id` | text PK/FK | References fact_order |
| `fact_item.item_number` | integer PK | Original order_item_id, scoped to one order |
| `fact_item.product_id` | text FK | References dim_product |
| `fact_item.merchant_id` | text FK | References dim_merchant |
| `fact_item.price` | numeric(14,2) | Original item merchandise value in BRL; nonnegative, required |
| `fact_item.freight` | numeric(14,2) | Original freight_value in BRL; nonnegative, required |
| `fact_merchant_order.order_id` | text PK/FK | References fact_order |
| `fact_merchant_order.merchant_id` | text PK/FK | References dim_merchant |
| `fact_merchant_order.item_value` | numeric(14,2) | Sum item price for that order/merchant |
| `fact_merchant_order.freight` | numeric(14,2) | Sum item freight for that order/merchant |
| `fact_merchant_order.items` | integer | Number of original item rows for that order/merchant |

## Order fields

| Field | SQL type | Definition |
|---|---|---|
| `order_id` | text PK | Original order identifier |
| `customer_id` | text FK | References dim_customer |
| `customer_unique_id` | text | Denormalised repeat identity from customer dimension; required |
| `status` | text | Original order_status snapshot |
| `purchased_at` | timestamp | Original order_purchase_timestamp; required |
| `delivered_at` | timestamp nullable | Original order_delivered_customer_date |
| `estimated_at` | timestamp nullable | Original order_estimated_delivery_date |
| `item_value` | numeric(14,2) | Sum item prices over the full basket; zero for itemless orders |
| `freight` | numeric(14,2) | Sum freight over the full basket; zero for itemless orders |
| `items` | integer | Item row count; zero for itemless orders |
| `payment_value` | numeric | Sum payment_value over all source payment rows; null if absent |
| `payment_rows` | integer | Source payment row count; zero if absent |
| `review_score` | integer nullable | Selected latest review, constrained to 1–5; missing stays missing |
| `eligible` | boolean | Items > 0 and status not canceled/unavailable |
| `late` | boolean nullable | Delivered calendar date > estimate calendar date; null if not a fully observed delivered order |

Order item sums are independent of payment and review multiplicity. Payment sum precision is preserved by PostgreSQL numeric. `item_value` is the full basket in the stored order fact; the API's `scope_value` is a query-only sum of selected merchant contributions.

## Raw sources

`raw.orders`, `items`, `payments`, `reviews`, `customers`, `sellers`, `products`, `geolocation` and `translation` preserve all original columns as text, using CSV null parsing. This avoids destructive type inference in the landing layer. Empty source fields become SQL null. Text reviews stay raw and are not displayed. Product physical attributes, shipping-limit timestamps, payment methods and postal geography are retained for future work but are not modelled in the MVP. No direct geographic join is made from repeated postal prefixes.

The ingestion manifest records every file, exact row count, SHA-256 and missing counts for all columns with missing values. Source filename mapping lives in `backend/ingest.py`. Original field definitions and context remain available on the linked Olist dataset page.

## Operational evidence

| Table | Grain | Fields |
|---|---|---|
| `ops.runs` | One successful publication / UTC `run_id` | `finished_at` timestamp, `manifest` JSONB (files, rows, hashes, null counts), `checks` JSONB (name, severity, failures) |
| `ops.attempts` | One attempt / `started_at` | `finished_at` nullable, `status` running/succeeded/failed, sanitised `error` nullable |

Error checks must have zero failures before publication. Warning counts describe retained original data and do not block it. A failed attempt is recorded outside the warehouse transaction; its manifest does not replace the last successful run. Retention of operational history is unbounded for this local MVP.

## API contracts

| GET endpoint | Result grain / purpose |
|---|---|
| `/api/meta` | Global purchase bounds and merchant states |
| `/api/overview` | One KPI summary + one row per observed purchase month |
| `/api/merchants` | Paginated merchant stats, comparison dates, reasons; sorts gmv/growth/risk |
| `/api/merchants/{id}` | One merchant dimension record |
| `/api/orders` | Up to 50 scoped orders per page; most recent purchase first |
| `/api/orders/{id}` | Full order fact + original item grain basket |
| `/api/fulfilment` | One summary + status and selected-review distributions |
| `/api/cohorts` | Cohort/month-offset active customer counts, repeat summary and global cutoff |
| `/api/quality` | Last successful manifest/checks and ten most recent load attempts |
| `/api/health` | Ready only after a successful publication |

Analytical scope parameters are `start`, `end`, `state`, `merchant`, `status`. Merchant/order IDs are validated before lookup; SQL values are bound parameters. Pagination and sort enumerations are bounded. The quality, meta, health and full order-detail endpoints are global and not date-scoped. See `/api/docs` for typed, executable contracts.
