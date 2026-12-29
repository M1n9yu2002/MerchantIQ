# KPI contracts

## Shared scope and units

All money is nominal Brazilian reais (BRL). Date filters use **purchase date**, include both start and end, and compare naive source-local timestamps as `>= start` and `< end + 1 day`. The API accepts an ordered range of at most 3,650 days. Merchant state is seller location, not customer state. Status is the recorded final snapshot status, not status at purchase time. The merchant detail uses the selected merchant ID and preserves the other filters. Filters are encoded in the URL. Data quality always describes the full loaded snapshot.

An **eligible order** has at least one item and is neither `canceled` nor `unavailable`. GMV is booked merchandise value; it includes other nonterminal statuses and is not net revenue, collected cash or delivered-only sales. A merchant/state scope uses only matching item contributions but counts each matching order once. Itemless orders appear in unscoped fulfilment only. No-item and canceled-only scopes return GMV zero and a null AOV.

## Executive and merchant measures

| Measure | Numerator / definition | Denominator / grain |
|---|---|---|
| GMV | Sum item `price` on eligible orders, matching merchant scope | BRL; exclude freight and payments |
| Orders | Distinct eligible `order_id` with matching item contributions | Order grain, not item or payment rows |
| AOV | Scoped GMV | Eligible distinct orders; null if zero |
| Active merchants | Distinct merchant IDs contributing to eligible orders | Merchant grain; not all registered sellers |
| All orders | All selected distinct orders, regardless of eligibility | Used for fulfilment and cancellation denominator |
| Merchant GMV | Sum the merchant's item prices on eligible orders | Merchant-order fact |
| Merchant order count | One row per merchant/order; eligible and all counts shown separately | Not additive across merchants |
| GMV growth | Current GMV / prior GMV − 1 | Null if prior GMV is zero |
| Prior period | Immediately preceding equal number of calendar days | Same merchant, state and status filters; historical absence is not estimated |
| Trend | GMV and eligible orders grouped by purchase calendar month | Months without any selected orders are absent, not interpolated |

Ranking supports descending GMV, growth or risk-rule count with deterministic merchant-ID tie breaking. Growth sorting places a missing baseline last. Top 50 rows per page, at most 100 API rows per request. A full-dataset date span has no meaningful earlier baseline in this dataset, so growth will be missing; select a shorter period such as August 2018 to demonstrate comparison. Period comparisons are not seasonally adjusted.

## Fulfilment and reviews

| Measure | Definition |
|---|---|
| Cancellations | Count selected orders with status `canceled`; `unavailable` is separate |
| Cancellation rate | Canceled orders / all selected orders |
| Observed deliveries | Status `delivered` with both delivered and estimated timestamps |
| Late delivery rate | Observed orders with delivered **calendar date** > estimated calendar date / observed deliveries |
| Mean delay days | Mean `max(delivered_date − estimated_date, 0)` over all observed deliveries; early/on-time are zero |
| Reviewed orders | Orders with one selected review score |
| Review average | Unweighted mean selected score per reviewed order, not per item |
| Review selection | Latest answer timestamp, then latest creation date, descending review ID, descending score. Missing values sort last. Exact ties with equal score cannot affect this KPI. |

Null denominators produce null ratios displayed as a dash. Missing reviews and timestamps are not converted to zero. Review and delivery outcomes belong to the whole order; the same outcome is associated with each participating merchant for merchant monitoring. It is an association, not an assignment of merchant fault. Status and review distribution counts reconcile to selected all-order counts (missing reviews are a separate bin).

## Customer cohorts

Repeat identity is `customer_unique_id`, not per-order `customer_id`. First eligible purchase is computed across **all source history within the selected merchant, merchant-state and status scope**. Date filters then select customers whose first purchase in that scope falls in the requested range. Subsequent activity is observed through the global source cutoff; the end-date filter does not truncate retention activity. This is scope-relative first purchase, not proof of first-ever purchase outside this dataset.

Cohort month is the calendar month of that first purchase. Month offset is calendar month difference, not elapsed 30-day periods. Each cell is distinct customers active at that offset / cohort customers. Month 0 includes the initial purchase and is 100%. A zero is shown only for an observed month with no purchases. Months beyond the source cutoff are unobserved and shown as a dash. The final source month is incomplete. A partial-month entry filter creates a partial-month cohort denominator.

Repeat customers have at least two eligible orders within the chosen scope across the observed history. Repeat rate = repeat customers / selected cohort customers. Multiple orders in one month count as a repeat purchase but contribute one active customer to that retention cell. Recent cohorts have shorter follow-up; rates are not adjusted for this censoring. Changing state, merchant or status can change a customer's cohort.

## Merchant risk rules

Rules are evaluated per merchant over the selected period. A merchant can trigger multiple rules. The UI shows every triggered reason rather than a predictive score.

| Signal | Trigger | Minimum evidence |
|---|---|---|
| Delivery delays | Late rate >20% | 20 observed delivered orders |
| Cancellations | Cancellation rate >5% | 20 selected orders |
| Low reviews | Mean selected review score <3.5 | 20 reviewed orders |
| GMV decline | Period GMV growth <−30% | 20 prior eligible orders and positive prior GMV |

Thresholds are illustrative operational policies, not learned or calibrated probabilities. No trigger does not establish low risk. No merchant penalties, interventions or causal conclusions are implied.

## Data-quality measures

Source keys must be nonnull and unique for orders, items, payments, customers, sellers, products and translation. Raw `review_id` and geolocation postal prefixes are not assumed unique. Model primary/foreign keys, item nonnegative money, review range, required identities and values, preserved order/item counts, payment/item total reconciliation and payment/review order references gate publication. Every source file records row count, SHA-256 and per-column missing count.

Warnings retain no-item orders, missing payments/reviews, duplicate reviews collapsed, delivered missing timestamps, delivered before purchase, product category/translation gaps and payment-to-basket differences. Payment reconciliation checks that all original payment amounts survive transformation. Payment-vs-basket equality is a separate observation; the source is not modified to make them match. There is no documented refund/discount ledger to explain those differences.
