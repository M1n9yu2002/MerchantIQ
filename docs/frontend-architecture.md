# MerchantIQ frontend architecture

Phase 2.1 extends the Phase 2 baseline (`170b515`) without changing the warehouse or original KPI contracts.

The application remains React + TypeScript + Vite. The PostgreSQL warehouse, ingestion, dimensions, facts and SQL KPI definitions remain unchanged. No generated transactions or hard-coded analytical values were introduced.

```mermaid
flowchart TD
    URL[URL view and scope] --> App[App route / filter state]
    Preferences[Local sidebar and appearance preferences] --> Shell[Responsive application shell]
    App --> Shell
    Shell --> Views[Independent analytical feature pages]
    Views --> Requests[Typed useAPI requests\nabort + request-key matching + retry]
    Requests --> API[Existing FastAPI metrics\nadditive merchant evidence / search]
    API --> Views
    Views --> Metrics[Metric strips and semantic values]
    Views --> Charts[Responsive SVG trend / bar charts / heatmap]
    Views --> Tables[Accessible table alternatives]
    Views --> Drawer[Native modal order drawer]
    Docs[Allowlisted original Markdown references] --> References[Secondary methodology workspace]
```

## Responsibilities

| File / directory | Responsibility |
|---|---|
| `main.tsx` | URL view/filter state, browser back navigation, drill-downs, route composition |
| `Shell.tsx` | Floating/collapsible sidebar, mobile navigation drawer, resources and appearance controls |
| `ui.ts` | Local preference persistence and system appearance observation |
| `api.ts` | API contracts and cancellable, keyed request lifecycle; no metric calculations |
| `components.tsx` | Page/section hierarchy, metric formatting, tables, pagination, filters, identifiers, modal focus/scroll behaviour |
| `analytics/TrendChart.tsx` | Exact API series, responsive SVG geometry, inspection controls and data table |
| `analytics/BarChart.tsx` | Count distributions and printed shares, with data alternatives |
| `analytics/MerchantTable.tsx` | Shared contribution/ranking and monitoring evidence presentation |
| `analytics/RiskEvidence.tsx` | Evidence and rule-definition presentation, never trigger calculation |
| `pages/` | Overview, merchant performance, merchant detail, cohorts, fulfilment, risk, quality, methodology and order detail |
| `tokens.css` | Light/dark design primitives, including type, geometry, focus, charts and status colours |
| `styles.css` | Reusable layouts and responsive component styling |

Lucide React is the only new runtime package. Charts use native SVG, HTML and React, avoiding a charting dependency. Axe is a development-only accessibility test dependency.

## Scope and request consistency

Analytical filters continue to use `start`, inclusive `end`, merchant state, recorded order status and optional merchant ID. Applying drafts writes the URL and changes the typed request key. A result is shown only if its stored key matches the requested scope; aborted or superseded requests cannot publish values to the current view. Retry is separate from data scope.

Navigation preserves date, state and status. Moving between main analytical destinations clears a merchant detail ID, matching the original MVP; selecting a merchant preserves the other filters. Browser back restores URL scope. Reset restores source-wide defaults and Overview. Quality has no dashboard filter controls because it represents the global publication snapshot. Methodology is also global.

The toolbar distinguishes the draft from active scope. Historical presets change drafts and require Apply. A disclosure provides a compact mobile layout; it is not a horizontally scrolling control bar. Empty, loading and error responses are separate; unavailable numerical values remain null formatted as a dash.

## Additive backend changes

`GET /api/merchants` retains its original parameter defaults and all original response fields. It now accepts:

- `q`: up to 128 characters; literal, case-insensitive substring matching against the complete scoped merchant ID, city or state before pagination.
- `signal`: `all` (default), `triggered`, or `insufficient`, to select monitoring queue membership.

Its response adds `evidence` per merchant (value, sample, threshold, minimum, direction, availability and trigger), and `monitoring` (assessed count, flagged count, incomplete coverage count and signal type counts). Summary counts are calculated after optional search and before queue filtering/pagination. They are never inferred from a 50-row page. `insufficient_observations` means at least one rule cannot be evaluated; it can overlap triggered merchants. Existing GMV, period growth, cancellation, delivery and review calculations are untouched. Original reasons remain unchanged and are reconciled to the evidence in tests.

`GET /api/reference/{document}` serves UTF-8 plain-text Markdown from a strict allowlist: KPI contracts, architecture, data dictionary, provenance, design system and frontend architecture. It does not accept arbitrary filesystem paths. The backend Docker image includes only top-level documentation Markdown, not screenshots or datasets. The UI provides a readable, wrapping source-reference view and links to original Markdown; it does not introduce a Markdown execution/rendering engine.

No tables, columns, raw source files, ingestion logic, KPI SQL or original API result semantics were changed. Stored risk probabilities were not added. Merchant search and monitoring summaries are Python post-processing over the same existing, bounded historical query result.

## Interaction lifecycle

Native `<dialog>` provides modal semantics and background inertness; a boundary key handler keeps Tab inside both navigation and order drawers. The original focused control and body overflow state are captured on opening and restored on unmount. Source-local calendar dates are formatted from the date component, preventing midnight delivery estimates from shifting to the previous day in an Asia/Taipei browser. Outside-click handling tests bounds before dismissal. Order values remain full basket; the selected merchant is marked separately at item grain.

Sidebar geometry and workspace margin share CSS variables and 240ms transitions; mobile breakpoints use a drawer rather than a compressed sidebar. Reduced-motion rules override animation and transition durations. Theme tokens update on user preference and system changes. Preferences are local UI state and do not mutate analytics requests.

## Verification

Existing backend oracles remain the authority for money, joins, grains, cohorts and outcome denominators. New real-data tests cover full-scope search, pagination, monitoring-summary reconciliation, evidence/reason consistency and the reference allowlist. Browser assertions inspect every chart point against API values and cover shell/appearance persistence, focus, filters, staleness suppression, drill-down baskets and contained overflow at 1440, 1280, 768 and 390px. Light and dark WCAG AA scans cover all main analytical routes; manual screen inspection and screenshot review complement these checks.

## Phase 2.1 extensions

`messages.ts` and `i18n.ts` provide the central typed bilingual catalog, subscribed locale state and source-safe formatting. `PreferenceMenu.tsx` owns the shared accessible radio-menu presentation and keyboard/dismissal behaviour. `LanguageControl.tsx` and `AppearanceControl.tsx` supply their options and state; `BrandMark.tsx` owns the product mark. Neither locale nor appearance enters an analytical request key. Stable column keys retain originating order-link focus when language changes inside a modal.

`analytics/KeyInsights.tsx` presents server-calculated evidence, not client-side estimates. `backend/experience.py` registers two additive read-only routes using the original filter dependency, order-grain scope and query helpers. `/api/timeseries` returns real day/week/month observations, while `/api/insights` returns complete-scope period, concentration and delivery evidence. Their definitions are documented in [KPI contracts](kpis.md); the original five API snapshots remain exactly equal to the baseline.

`TrendChart.tsx` selects a sensible automatic grain, allows explicit overrides and disables additional monthly fetching when the original overview series suffices. Missing calendar buckets are not interpolated. Single-bucket results use a compact summary. The SVG axis uses compact day/week labels at narrow widths while exact dates and values remain available through inspection and the data table.

See [Phase 2.1 verification](phase2.1-verification.md), [internationalisation](phase2.1-internationalisation.md) and [interaction lifecycle](phase2.1-interaction-system.md) for executed checks and limitations. No runtime package was added in Phase 2.1.
