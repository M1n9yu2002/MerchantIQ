# Phase 2 verification and design review

> Historical baseline documentation. The current product is MerchantIQ; see the Phase 2.1 documentation for current branding and interactions.


Completed locally on **2026-12-29** in `<local-project-root>`.

- Baseline: `41e2426`.
- Branch: `phase2/product-design-ux`.
- Final commit: recorded in the delivery response and local Git history (`git log -1`).
- Running production UI: http://localhost:5173
- API documentation: http://localhost:8000/api/docs
- No public deployment, remote push or personal-portfolio changes were performed.

## Delivered design and UX

The live portfolio and published CSS were audited before implementation. The application adapts its system typography, approximately 600-weight headings, editorial spacing, thin separators and floating blurred navigation into a green analytical product. Its product name remains Merchant Intelligence Platform.

The desktop shell uses a 240px / 68px floating glass sidebar with 16px insets, rounded active navigation, Lucide icons, accessible icon-only labels/tooltips and a 240ms shared width/content transition. Collapse and light/dark/system appearance preferences persist locally. System colour changes and reduced-motion preferences are respected. Mobile and tablet use a vertical modal navigation drawer.

All MVP areas remain operational:

1. Executive metric strip and exact real-data monthly GMV/orders charts with responsive axes, interactive point/month inspection and an accessible original data table. Sparse points are not connected into a misleading decline; source-tail and partial-period context remain visible.
2. Merchant search over the complete scope, sort controls, configurable 25/50/100-row pages, aligned numeric columns, sample sizes, missing baselines and evidence.
3. Customer metrics and interactive retention heatmap with a separate M0 baseline, labelled bins, exact counts, two-decimal small percentages, observed zero and future-month distinctions, cutoff and right-censoring context.
4. Fulfilment metrics and horizontal status/review distributions with denominator context and table alternatives.
5. Merchant monitoring summary, signal counts, queue, illustrative rule definitions and inspectable observed values, sample sizes and thresholds. Incomplete observations are distinct from no triggered rule.
6. Global data-quality summary, publication gates, source warnings, reconciliation discrepancies, last successful load, recent attempt history, original hashes/missing values and technical references. Historical DivisionByZero failures remain visible and retained.
7. Compact active-scope filters, source-anchored presets, apply/reset, preserved analytical scope, URL/back navigation, stale-request suppression, loading/empty/error/retry states and merchant/order drill-downs.

Merchant detail has its own contribution, growth, delivery/review, risk, trends and order-history layout; it does not reuse the entire executive dashboard or show a redundant active merchant count of one. Full identifiers and copy are available. Order detail is a desktop drawer and mobile full-screen view with full-basket values, original items, merchant links, keyboard dismissal, focus restoration and body-scroll restoration.

## Automated results

| Verification | Result |
|---|---|
| Existing Pytest suite | 26 passed |
| Additive API tests | 6 passed |
| Complete Pytest run | **32 passed**, 13.66s |
| Existing browser workflows | 4 passed; the mobile workflow opens the new filter disclosure before using its original assertions |
| New Phase 2 browser workflows | 14 passed |
| Complete browser run against final production Docker services | **18 passed**, 45.9s |
| TypeScript / Vite production build | Passed |
| Docker backend and production frontend builds | Passed |
| Docker real-data pipeline | Succeeded; latest attempt left successful |
| Frontend dependency audit | 0 reported vulnerabilities |
| Original warehouse model and ingestion files | Unchanged from `41e2426` |

A single upstream Starlette/AnyIO TestClient deprecation warning remains. Playwright also reports a terminal colour-environment warning; neither indicates an application failure.

Browser checks exercise:

- Sidebar geometry, expanded/collapsed persistence, tooltips and arrow-key navigation.
- Light/dark preferences, persistence, system appearance and reduced motion.
- Mobile drawer focus boundaries, Escape, focus restoration and scope-preserving navigation.
- Historical presets, apply/reset, URL/reload behaviour, pending-request suppression and retry.
- Merchant full-scope search, page size, detail and original full-order basket values.
- Order-source calendar dates in an Asia/Taipei browser, preventing midnight estimates from shifting to the previous day.
- Every monthly SVG point in both measures against the API series, original table row counts, and valid SVG viewport bounds so axes and data points remain visible.
- Small but non-zero retention against an actual source cohort; it cannot be displayed as an observed `0%`.
- Risk summary/evidence, cohort keyboard interaction and unfiltered quality scope.
- All six main analytical destinations at 1440×1000, 1280×800, 768×1024 and 390×844, including document overflow and metric clipping.
- Axe WCAG 2 A/AA, 2.1 AA and 2.2 AA scans in light and dark on all six main destinations; no violations were reported. The mobile navigation and full-screen order drawer also pass these scans.

Manual rendered-screen review complements the automated checks. Keyboard and chart inspection, contained table scrolling, sidebar states, themes and drawer behaviour were inspected using the actual browser. This does not claim exhaustive screen-reader, Safari or Firefox certification.

## Numerical consistency

Before refactoring, the live original API responses were saved locally. After implementation, every legacy response field was compared recursively, retaining array order and full numeric values. New additive fields were allowed; no old values changed.

| Snapshot | Result |
|---|---|
| Full-history overview | Exact match |
| SP / August 2018 overview | Exact match |
| First 100 August 2018 merchant rows, all original fields | Exact match |
| Full-history fulfilment, including distributions | Exact match |
| Full-history cohorts, every cohort/month cell and repeat summary | Exact match |

Full-history GMV remains **BRL 13,494,400.74**, eligible orders **98,199**, AOV **BRL 137.42** when displayed, and active merchants **3,053**. Original source counts remain **99,441 orders**, **112,650 items** and **1,550,922 rows across nine files**. Original CSV hashes and warehouse grains are preserved. Test fixtures use real CSV data, not fabricated transactions.

The failed-rebuild test deliberately records DivisionByZero and verifies rollback. A subsequent successful Docker pipeline publication preserves the real data and leaves a successful latest attempt. No historical failure rows were deleted.

## Additive backend scope

No fact/dimension schema, ingestion pipeline or original SQL metric definition changed. Merchant search (`q`), monitoring queue selection (`signal`), evidence fields and complete-scope monitoring summaries extend the existing merchant endpoint without changing default parameters or legacy fields. They are required to avoid calculating search results or global signal counts from a paginated frontend subset. Tests reconcile them to all real merchant rows.

An allowlisted read-only reference endpoint serves original project Markdown locally; Docker includes top-level documentation Markdown. It provides access to methodology, provenance, data dictionary, lineage/ERD and design/architecture notes without adding a Markdown execution dependency.

## Screenshots and evidence

[Phase 2 screenshot index](screenshots/phase2/README.md) contains **64 PNGs** with a [machine-readable manifest](screenshots/phase2/manifest.json). Every main analytical page and merchant detail is captured on desktop/mobile in light/dark. Supplemental images cover expanded/collapsed glass navigation, mobile navigation, full/order-item drawer states, applied filters, empty results, simulated HTTP 503 errors, laptop and tablet layouts. The error screenshots simulate service failure only; no transaction values are replaced. Original MVP PNGs remain unchanged in `screenshots/desktop` and `screenshots/mobile` for comparison.

Local ignored evidence includes `data/phase2-pytest.log`, `phase2-production-browser.log`, `phase2-docker-build.log`, `phase2-docker-web-final.log`, `phase2-container-ingestion.log`, `phase2-baseline.json` and screenshot review artefacts. No credentials, raw CSVs, archives or dependency/build directories are tracked.

Reproduce screenshots with `node scripts/capture-phase2.mjs` after starting the production stack. It writes only the Phase 2 subdirectory and verifies merchant-copy actions while capturing. No remote publication is needed.

## Known limits and remaining blockers

- Chromium is the verified engine. Native date/select presentation can differ on other browsers/operating systems; universal assistive-technology coverage was not assessed.
- Wide merchant, order, source-manifest and cohort tables intentionally scroll inside labelled containers. Sticky identifiers and full data remain accessible; they are not hidden to force a narrow layout.
- The reference workspace shows readable source Markdown, including Mermaid source; it is not a rendered diagram editor.
- Table search, sorting and page-size choices are per-view controls; analytical date/state/status scope persists in URLs, while appearance and sidebar preferences persist locally.
- The quality UI exposes the ten most recent attempts, preserving the original API contract. Older records remain in `ops.attempts`.
- Dataset limitations remain: historical anonymous ecommerce, sparse late source periods, missing outcomes, payment/basket discrepancies, whole-order merchant associations and censored follow-up. Monitoring thresholds are illustrative, not probabilities or causal claims.
- Public-deployment authentication, TLS, tenant controls and operational hardening remain outside the local portfolio scope.

**Remaining blockers: none for local Phase 2 review.** The running application is ready for the user's design review. Work stops here without external publication.
