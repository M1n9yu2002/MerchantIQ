# Verification report

> Historical baseline documentation. The current product is MerchantIQ; see the Phase 2.1 documentation for current branding and interactions.


Verified locally on the user's Apple Silicon Mac on **2026-12-29**. Project root: `<local-project-root>`; safe local root check passed. No external disk is required. No repository was published or pushed.

## Completed MVP scope

All seven requested feature areas are functional: executive GMV/orders/AOV/active merchants; paginated merchant rankings, equal-period growth, trends and detail; customer cohorts and repeat purchase; fulfilment/cancellations/reviews; rule-based merchant risk; quality evidence and ingestion attempts; date/state/status filters and merchant/order drill-downs. Presentation uses English text, responsive layouts, shared components, modular feature pages and central CSS tokens. Filters persist in browser URLs and history. Empty, missing, loading and service-error states are exercised.

## Real data and repeatability

The official public Kaggle download succeeded without authentication. Nine CSVs contain **1,550,922 source rows**, including **99,441 orders** and **112,650 order items**. The pipeline ran successfully from both the local Python virtual environment and the Linux Docker pipeline service. Repeated successful rebuilds retained identical source hashes, fact counts and KPI totals. A deliberately failed rebuild preserved the last published order count and successful run ID; the failure remained in the attempts log. A subsequent successful real-data load leaves the latest attempt successful. The deliberate `DivisionByZero` attempt visible in quality history is the resilience test, not an unresolved load failure.

| Published model | Verified rows |
|---|---:|
| dim_customer | 99,441 |
| dim_merchant | 3,095 |
| dim_product | 32,951 |
| fact_order | 99,441 |
| fact_item | 112,650 |
| fact_merchant_order | 100,010 |

Full-history, unfiltered KPI snapshot:

| KPI | Measured value |
|---|---:|
| GMV, excluding canceled/unavailable and freight | BRL 13,494,400.74 |
| Eligible orders | 98,199 |
| AOV, displayed to two decimal places | BRL 137.42 |
| Active merchants | 3,053 |
| All orders | 99,441 |
| Cohort customers | 94,983 |
| Repeat customers | 2,887 |

These are observed results for this source and metric contract, not static frontend values. Browser assertions obtain expected KPIs from the API; backend assertions independently recompute expected values from original CSVs.

## Automated validation

- **26 Pytest checks passed**, covering independent CSV-to-API KPI reconciliation across six scopes, merchant scope, real multi-way fan-out examples, model grains, referential integrity, complete item/payment reconciliation, fulfilment and review selection, full retention-cell reconstruction, repeat purchase, cohort entry windows, merchant growth/rule explanations, empty results, invalid filters, quality evidence, trend reconciliation and failed-publication rollback.
- **4 Playwright workflows passed** against the running production Docker web/API services: filters/URL persistence/empty results; merchant pagination/detail/order basket/back navigation; cohorts/fulfilment/risk explanations/quality evidence; mobile layout and injected service-error presentation.
- **TypeScript checking and Vite production build passed.**
- **Docker API, web and pipeline images built successfully.** Official PostgreSQL 16.8 runs locally; API and DB health checks pass. nginx serves the compiled React app. API routes, OpenAPI docs and health endpoints respond locally.
- Frontend `npm audit` reported **0 vulnerabilities** at verification time. A Python dependency security audit was not performed.
- One upstream Starlette/AnyIO TestClient deprecation warning occurs in Pytest; no application assertion failed. Playwright emits a terminal color-environment warning, with no impact on browser results.

Evidence is retained locally under ignored `data/`: `pytest.log`, `playwright.log`, `docker-final-build.log`, `container-ingestion.log`, `manifest.json`, `quality-desktop.png`, `overview-mobile.png`. Retained-on-failure traces are under `data/browser-results`. No raw transactions, logs or credentials are committed. The source manifest hashes and aggregate counts are documented in `provenance.md`.

## Running services and known limitations

- UI: http://localhost:5173
- API docs: http://localhost:8000/api/docs
- PostgreSQL: loopback port 55432; credentials only in ignored `.env`.

The MVP uses full historical rebuilds and a shared publication lock, so reads can pause briefly during ingestion. It has no public authentication, tenant controls, TLS, least-privilege database role, incremental orchestration, external alert delivery or remote backup. The API enforces read-only transactions, but its local database credential still owns the models. Loopback-only bindings are deliberate. Browser verification used Chromium; other browser engines were not tested. No unique dataset backup was necessary because the original source is public and reproducible; this does not replace a backup strategy for future unique user data.

Source limitations remain visible: no refund ledger, source payment discrepancies, missing outcomes, anonymous merchants, historical final-status snapshots, whole-order outcomes shared by merchants, and censored customer follow-up. The very small September/October 2018 tail is not a stable operational period. Risk thresholds are illustrative and not calibrated. See `kpis.md` and `provenance.md` for exact interpretation.

**Blockers: none for the delivered local MVP.** Visual identity, animation and public deployment are intentionally outside this delivery. Stop here and refine design separately.
