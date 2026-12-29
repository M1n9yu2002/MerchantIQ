# MerchantIQ — Phase 2.1 verification

Verified locally on 29 December 2026 (Asia/Taipei), extending Phase 2 commit `170b515` on `phase2.1/merchantiq-interactive-experience`. This report describes the executed local portfolio checks, not a public-production certification. No external publication, remote push, portfolio-site modification or Phase 3 work was performed.

## Delivered behaviour

MerchantIQ now has a geometric application mark/favicon, bilingual product metadata and an independent identity attributed to Mingyu Wang. The physical project directory, infrastructure and internal route identifiers are retained. The Olist attribution and CC BY-NC-SA 4.0 licence remain visible, with no implied Uber, Uber Eats or Olist affiliation.

The interface retains the vertical 240px/68px sidebar, persisted collapse preference, light/dark/system appearance and accessible off-canvas navigation. Selective glass, shared motion tokens, Chinese font fallbacks, readable opaque analytical surfaces and reduced-motion handling refine the existing components. Language selection is available in both sidebar states and inside the order drawer. Typed English/Traditional Chinese resources cover 439 messages; original technical Markdown is clearly labelled English.

Applied scope indicators are removable; drafts remain unapplied until Apply. Merchant search and sorting operate over the full scope, with visible sortable headers, selectable page sizes and contained sticky-header scrolling. Dedicated merchant pages, full-basket order drawers, cohorts, fulfilment distributions, monitoring evidence and global quality history remain functional.

The overview supports explicit/automatic day, week and month aggregation from real transactions, exact chart inspection/data tables and compact single-observation presentation. Short daily/weekly labels remain legible at 320px; exact dates remain in inspection/table alternatives. Key Insights show supported period changes, complete-scope merchant concentration and observed delivery reliability with dates, denominators and evidence.

## Original data and contract preservation

Five fresh Phase 2 API snapshots were saved before implementation in ignored local `data/phase2.1/baseline.json`. Final HTTP JSON comparisons are exact equality, including existing nested merchant fields, not just rounded headline KPIs:

| Original request | Result |
|---|---|
| `/api/overview` | Exactly equal |
| `/api/overview?start=2018-08-01&end=2018-08-31&state=SP` | Exactly equal |
| `/api/merchants?start=2018-08-01&end=2018-08-31&limit=100` | Exactly equal |
| `/api/fulfilment` | Exactly equal |
| `/api/cohorts` | Exactly equal |

Full-history results remain **BRL 13,494,400.74 GMV**, **98,199 eligible orders**, **3,053 active merchants**, and **99,441 all orders**. AOV is **BRL 137.42** when displayed; the unrounded API ratio is unchanged. Source counts remain **112,650 items** and **1,550,922 original rows across nine files**. [Provenance](provenance.md) retains the authorised Olist download, licence, exact file counts and source limitations. No raw datasets or credentials are included in Git.

`backend/model.sql` and `backend/ingest.py` have no diff from `170b515`. Fact/dimension grains, joins, customer identities, eligibility, payment/freight separation, delivery denominators, risk thresholds and atomic publication are preserved. New routes reuse the original one-row-per-order scope; merchant contributions are aggregated before association with outcomes.

The real-data Pytest suite checks CSV/warehouse reconciliation, nulls, uniqueness, references, multi-way join inflation, KPI calculations, cohort identity, delivery/review denominators and failed-publication rollback. The rollback test intentionally adds a failed attempt. A subsequent successful Docker ingestion leaves the latest attempt `succeeded`, retaining historical failure evidence rather than deleting it.

## Additive API surface

`backend/experience.py` adds only read-only `/api/timeseries` and `/api/insights`, registered with the original filter/scope/query helpers. Time grain is allowlisted. Weeks begin Monday; selected inclusive purchase-date boundaries remain unchanged. Missing calendar buckets are not generated. Insights use complete-scope calculations and suppress unsupported comparisons outside source coverage, at the sparse extract tail, or without a positive baseline. The UI never computes a global concentration or rule summary from a paginated subset.

The reference allowlist adds the three Phase 2.1 design/interaction/internationalisation documents. API documentation title is MerchantIQ. Original analytical routes and response contracts are unchanged. Detailed definitions and comparison intervals are in [KPI contracts](kpis.md); component boundaries are in [frontend architecture](frontend-architecture.md).

## Executed checks

| Check | Executed result |
|---|---|
| Full Pytest, including independent real-CSV Polars oracles | **42 passed**, 16.66s; one upstream Starlette/AnyIO deprecation warning |
| Final full Playwright regression suite on Docker production build | **39 passed**, 2.5 minutes |
| Final chart/catalog targeted checks before capture | **4 passed**, 5.6s; subsequently included in the full suite above |
| TypeScript `tsc -b` and Vite production build | Passed, including latest compact-axis changes |
| Docker API/web builds and local Compose startup | Passed; healthy database/API and running web |
| Five original API snapshot comparisons | Exact equality |
| Separate production console/runtime audit | **36 view checks**, zero unexpected console errors or uncaught page errors; both locales/themes, seven routes plus merchant/order details |
| Production runtime `npm audit --omit=dev` | Zero reported vulnerabilities |
| Historical/current artifact hashes and PNG dimensions | All verified |
| WebM decode/seek smoke checks | Both recordings decoded successfully |

Translation tests verify identical keys, nonempty Chinese entries and matching placeholders. Locale-switch tests verify immediate `html.lang`/title changes, local persistence, no analytical refetch, retained scope/search/sort/page size, an open order drawer and restored originating focus. Sidebar and appearance persistence remain covered by the existing regression suite.

Browser checks include all six main analytical views in both languages and both appearances at **1440×1000**, **1280×800**, **768×1024**, **390×844** and **320×844**. They assert contained document overflow and numerical labels. Merchant detail, order drawer, mobile navigation, keyboard chart/table interactions, exact chart/API values, single observations, draft/applied scope, errors, empty states and reduced motion have dedicated assertions.

Axe checks cover the analytical workspaces in light/dark and both languages, complementing keyboard/focus assertions and actual screenshot review. They do not establish universal accessibility or replace a manual assistive-technology audit.

### Optional engines

Firefox and WebKit were attempted, but their Playwright executables were not installed locally (`firefox-1589`, `webkit-2413`). They are **unavailable/skipped**, not passing. Primary verification uses bundled Playwright Chromium **161.0.8219.4** through Playwright **1.66.1**. No additional runtime dependency was introduced in this phase.

## Production evidence and performance

[The screenshot/recording index](screenshots/phase2.1/README.md) contains **21 representative PNGs** and **two silent WebM recordings**, captured from the running Docker production build. It covers both languages/appearances, sidebar states, selectors, temporal aggregation, search/sort, merchant detail, order drawer, cohorts, fulfilment, risk, quality, mobile, empty and error states. The error capture simulates HTTP 503 only; it does not fabricate transactions or KPI responses.

SHA-256 checks pass for all **25 original MVP**, **64 Phase 2**, and **23 new image/video** artifacts. PNG dimensions match each manifest. WebM headers/lengths match and Chromium successfully decodes their first and midpoint frames: desktop **1440×1000 / 8.28 seconds**, mobile **390×844 / 5.56 seconds**. These are short representative interactions, not narrated walkthroughs. Earlier screenshot pixels/manifests remain unchanged.

The local production scroll-frame sample records 120 animation frames per mode: regular median **16.7ms**, p95 **16.8ms**; reduced-motion median/p95 **16.7ms**. Neither sample contains a frame interval above 50ms. [Raw measurements](screenshots/phase2.1/performance.json) describe this Mac/Chromium sample only, not a performance guarantee for other devices. Latest build assets are approximately **345.40kB JavaScript / 104.74kB gzip**, **35.33kB CSS / 8.15kB gzip**.

## Reproduce and review

Project root: `<local-project-root>`. Follow [README startup instructions](../README.md) for first-time authorised download, environment setup and real ingestion. On this Mac Docker Desktop uses context `desktop-linux`.

```sh
~/.local/bin/codex-local check "$PWD"
docker --context desktop-linux compose build api web
docker --context desktop-linux compose up -d --force-recreate api web
. scripts/env.sh
.venv/bin/python -m pytest -q
# The rollback test leaves a failed attempt by design; retain it and publish again:
docker --context desktop-linux compose --profile tools run --rm pipeline
cd frontend
npm ci
npm run build
npx playwright test
cd ..
node scripts/capture-phase21.mjs
```

Review UI: **http://localhost:5173**. API contracts: **http://localhost:8000/api/docs**. The database/API are healthy and the production web container is running; ports bind to loopback. No external disk is needed for normal operation. Detailed temporary test logs and the fresh baseline are retained locally under ignored `data/phase2.1/`; screenshot manifests and required documentation are versioned.

## Remaining limitations

- Historical anonymised Brazilian ecommerce is not current food-delivery behaviour. Sparse September–October 2018 data, censored cohorts, missing outcomes and unexplained payment/basket differences remain visible.
- Whole-order delivery/review associations do not isolate merchant responsibility. Thresholds are illustrative explainable rules, not calibrated predictions or proof of low risk.
- Original technical sources/OpenAPI remain English. Browser testing is Chromium-only because the optional local engines were unavailable. Automated accessibility and local timing samples have the limits stated above.
- The application remains a local portfolio MVP. Public authentication, tenancy, TLS and deployment operations are outside this phase.

**No blocker remains for local Phase 2.1 design review.** The application is left running. Implementation stops here pending approval for Phase 3 or any external publication.

## Appearance-menu refinement

The subsequent appearance-menu change replaces the native select with the same shared `PreferenceMenu` used by language selection. Trigger spacing, glass surface, checked-option background/check mark, collapsed positioning and menu motion now match. Existing light/dark/system behaviour, storage, locale and analytical scope remain unchanged.

Arrow keys and Home/End navigate options, Escape restores trigger focus, Tab leaves and dismisses the menu, and outside clicks close it. The mobile menu dismisses independently of its parent navigation dialog. The shared component also retains the compact language control inside order details. Capture regeneration uses the updated menu interaction, preserving all earlier screenshot pixels.

Focused browser checks passed (**2 tests / 3.9s**), including matched trigger geometry, no analytical refetch, persisted appearance, keyboard/focus behaviour, collapsed positioning and 320px Chinese navigation. TypeScript and Vite production build passed; the production web image was rebuilt and recreated. No analytical/backend logic changed, so Pytest was not rerun for this presentation-only refinement.

The final complete Playwright suite against the updated production build passed: **41 tests / 2.5 minutes**, including both locales/themes, all five viewport widths, existing workflows and automated accessibility checks. Logs are retained locally in ignored `data/appearance-menu-browser-final.log`.

[Desktop/mobile light-menu captures](screenshots/appearance-menu/README.md) document the actual production build. The local application remains at http://localhost:5173; no external publication was performed.
