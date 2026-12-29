# MVP screenshots

Historical Phase 1 evidence is preserved below. Current MerchantIQ review artifacts: [Phase 2.1 screenshots and recordings](phase2.1/README.md); previous redesign: [Phase 2](phase2/README.md).

Captured with Playwright Chromium 161.0.8219.4 against the running local production app at `http://127.0.0.1:5173` on 2026-12-29T02:45:59.253Z.

Desktop viewport: **1440 × 1000**. Mobile viewport: **390 × 844**, touch/mobile emulation. Device scale factor: 1. All feature and filter screenshots use full-page capture, so image heights expand to include the rendered page. Navigation strips and supplementary order-dialog images are element captures.

All seven MVP feature areas are covered below. Merchant performance and risk use August 2018 to show a real previous-period growth comparison. Other feature pages use the full source history. Applied filters were entered through the UI; empty results use January 2020. No transactions were generated, no API responses were replaced, and no app code, styling or DOM content was changed.

The current app has **horizontal top navigation, not a navigation sidebar**. The navigation images capture that existing component. Mobile start/end strips show both ends of its horizontally scrollable menu. Full-page mobile screenshots retain the existing horizontal scroll positions inside wide tables; they show the actual responsive interface without expanding or restyling tables.

| Area / state | Desktop | Mobile |
|---|---|---|
| Feature 1: executive overview; default filter state | [PNG · 1440 × 2079](desktop/01-executive-overview.png) | [PNG · 390 × 3154](mobile/01-executive-overview.png) |
| Feature 2: merchant ranking, August 2018, with period growth | [PNG · 1440 × 4280](desktop/02-merchant-performance.png) | [PNG · 390 × 4436](mobile/02-merchant-performance.png) |
| Feature 3: customer cohorts and repeat purchase | [PNG · 1440 × 2053](desktop/03-customer-cohorts.png) | [PNG · 390 × 2614](mobile/03-customer-cohorts.png) |
| Feature 4: delivery delays, cancellations and reviews | [PNG · 1440 × 1295](desktop/04-fulfilment.png) | [PNG · 390 × 2450](mobile/04-fulfilment.png) |
| Feature 5: risk signals with expanded rule definitions, August 2018 | [PNG · 1440 × 4458](desktop/05-merchant-risk.png) | [PNG · 390 × 4700](mobile/05-merchant-risk.png) |
| Feature 6: validation, ingestion attempts and expanded source evidence | [PNG · 1440 × 3186](desktop/06-data-quality.png) | [PNG · 390 × 6076](mobile/06-data-quality.png) |
| Feature 7 filters: August 2018, SP merchant state, delivered status | [PNG · 1440 × 1000](desktop/07-filters-applied.png) | [PNG · 390 × 1642](mobile/07-filters-applied.png) |
| Merchant detail with trends, period growth and order list | [PNG · 1440 × 4211](desktop/08-merchant-detail.png) | [PNG · 390 × 6605](mobile/08-merchant-detail.png) |
| Feature 7 drill-down: full order basket modal over merchant detail | [PNG · 1440 × 4211](desktop/09-order-drilldown.png) | [PNG · 390 × 6605](mobile/09-order-drilldown.png) |
| Filter empty state: January 2020 with retained SP and delivered scope | [PNG · 1440 × 1000](desktop/10-filters-empty.png) | [PNG · 390 × 1625](mobile/10-filters-empty.png) |
| Existing horizontal navigation, start position | [PNG · 1440 × 61](desktop/11-navigation-start.png) | [PNG · 390 × 59](mobile/11-navigation-start.png) |
| Existing horizontal navigation, end position | Not applicable | [PNG · 390 × 59](mobile/12-navigation-end.png) |
| Order basket dialog detail | [PNG · 1000 × 496](desktop/13-order-dialog.png) | [PNG · 352 × 760](mobile/13-order-dialog.png) |

**25 PNG files**. Exact URLs, viewport settings, output dimensions, file sizes and capture time are recorded in [manifest.json](manifest.json). Capture completed without browser runtime errors or failing API responses.

## Phase 2 comparison

The original MVP PNGs above are preserved unchanged. See [Phase 2 screenshots](phase2/README.md) for the redesigned application.
