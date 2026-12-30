# Dataset provenance and licensing

Data provider: **Olist**. Dataset: **Brazilian E-Commerce Public Dataset by Olist**.

- Original publication: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce
- Download endpoint used: https://www.kaggle.com/api/v1/datasets/download/olistbr/brazilian-ecommerce
- Retrieval: 2026-12-29 on the local Mac, directly from Kaggle's public endpoint; no authentication or mirror was needed.
- Licence stated on the source page: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Attribute Olist, use noncommercially, and preserve the required licence for shared data derivatives. Check the original terms before any commercial use. A portfolio does not grant rights to repurpose the data commercially.
- The endpoint was not version-pinned; the file hashes below identify the exact source used. A future download can differ and should be revalidated.
- Raw archives, CSVs, operational exports, credentials and build caches are ignored by Git. No dataset was generated. No source transactions were substituted. Source CSVs and archives are not redistributed in Git. The public demonstration uses derived analytical views with Olist attribution.

## Measured source files

These counts and hashes were calculated from the downloaded CSVs by the working ingestion, not copied from a dataset description.

| Source file | Rows | SHA-256 |
|---|---:|---|
| olist_orders_dataset.csv | 99,441 | `8df58ef3d2d7e9944010f7beecd9b75367f5588ec6e3c91cec19ae3345ef9ecf` |
| olist_order_items_dataset.csv | 112,650 | `0bc4d068c4fe38cbb01bd90e8746e3c613fe7b4baef75fab7b0e329701c3e279` |
| olist_order_payments_dataset.csv | 103,886 | `4f713964f2815dbbaa40b9488268c55aac3627bfce5aa96cf58d1f3616de3cc0` |
| olist_order_reviews_dataset.csv | 99,224 | `012b61c7593e34f51fa614efdf802b9c7056ce6aae5307ddb93236e7cfc797d7` |
| olist_customers_dataset.csv | 99,441 | `983a422239e1712ded753b3bf9ecf47dc73f144d306029dcfa99e70a226883d2` |
| olist_sellers_dataset.csv | 3,095 | `1f643d2b950373b85735e7794b20986f528d7a000432e7c6f9bcbb44d0846a0e` |
| olist_products_dataset.csv | 32,951 | `3e6569628a17fbc75fd206ee357b59e20364b9afa90f5b6cd5b4d624c58aa9cc` |
| olist_geolocation_dataset.csv | 1,000,163 | `b514f6fc991b9566aeba02aa5d67e2c3630f034b60a0e05aa0d082a3b66d88d6` |
| product_category_name_translation.csv | 71 | `a81f0d1f27b27e7293f761bc79e3ce8f348ee39c4b3ed3e49bde38f478586278` |

Total original source rows: **1,550,922** across **9 files**.

Actual purchase timestamps span 2016-09-04 through 2018-10-17. Olist describes anonymised real commercial data: company/partner references in review text were replaced. The dataset is a historical Brazilian ecommerce marketplace snapshot, not food delivery or current marketplace behaviour. Merchant IDs are anonymous sellers and cannot be translated into real businesses or restaurants.

## Source observations retained

| Observation | Affected rows |
|---|---:|
| orders without items | 775 |
| orders without payments | 1 |
| orders without reviews | 768 |
| multiple reviews collapsed | 551 |
| delivered missing timestamps | 8 |
| payment vs items and freight differences > BRL 0.01 | 1,075 |
| delivered before purchase | 0 |
| products without category | 610 |
| products without English category | 623 |

All source rows are retained in `raw`. Missing categories, delivered timestamps and reviews remain visible. Repeated reviews are reduced deterministically for order metrics; no review score is invented. Raw geolocation contains repeated postal prefixes and is deliberately not joined into the facts. Payment values reconcile from raw to order aggregates, but some payment totals differ from basket-plus-freight; those differences remain unexplained and unchanged.

## Limitations of interpretation

The source lacks a complete event/state history, refund and adjustment ledger, merchant costs, commissions, restaurant identity, campaign exposure and intervention logs. Final order status cannot establish when a cancellation occurred. Payment-vs-basket differences cannot be assigned to refunds or discounts without evidence. Customer identity is stable only within the anonymised source; first purchase means first observed in scope. Recent cohorts are right-censored, with a partial final source month. Tiny late-period volumes should not be used for stable operational conclusions.

This MVP measures booked merchandise GMV rather than net revenue. Freight is separate. Reviews and delivery dates describe orders, including baskets with multiple merchants, so merchant-level outcomes cannot isolate merchant responsibility. Risk thresholds are transparent examples, not calibrated or causal models. Missing outcome denominators are displayed and documented rather than converted into good outcomes.
