# MerchantIQ — Phase 2.1 design system

**MerchantIQ** · Merchant Intelligence & Analytics · 商家智慧分析平台.

The working directory, schemas, infrastructure names and route paths retain their existing identifiers. MerchantIQ is an independent historical ecommerce portfolio by Mingyu Wang, with no affiliation with Uber, Uber Eats or Olist. The original Olist attribution and CC BY-NC-SA 4.0 licence remain visible.

## Design family and identity

The existing portfolio reference at https://m1n9yu2002.github.io/zh/ informs system typography, editorial rhythm, rounded glass geometry and restrained motion. Its original CSS audit and screenshot remain under ignored `data/phase2-reference/`. No portfolio-site changes were made. MerchantIQ retains its own neutral/green palette and functional analytical layout.

A geometric application mark combines three ascending stems and a small ring/tail, referencing chart structure and the IQ wordmark without AI sparkles, mascots or gradients. `BrandMark.tsx` supplies the interface mark and `public/mark.svg` the favicon. Product titles, metadata and API documentation use MerchantIQ. Historical Phase 1/2 documents and screenshots identify their original baseline and are kept for comparison.

## Tokens

`tokens.css` remains the single source for typography, colour, spacing, radius, glass, semantic status and motion. SF Pro Display/Text and system fallbacks include PingFang TC and Noto Sans TC. Latin headings retain restrained negative tracking; Traditional Chinese headings use normal tracking. Analytical numerals remain tabular.

The light canvas is #F5F6F4 with #182D2A text and #087F65 accent; dark surfaces and the tested high-contrast heatmap bins remain from Phase 2. Glass is selective: navigation, drawers and floating menus use translucent surfaces, a fine edge, 20px blur/saturation and restrained elevation. Data panels and tables remain opaque. Unsupported backdrop filtering falls back to an opaque surface.

Sidebar geometry remains 240px / 68px at 16px insets. Resource, language and appearance controls stay in the lower region; a compact-height layout keeps controls usable on 800px laptop displays. Tablet/mobile use the original off-canvas modal drawer rather than horizontal primary navigation. Collapsed language selection opens a labelled menu beside the sidebar.

## Analytical refinement

- Removable active-scope indicators modify the actual applied filter. Draft controls remain separate until Apply and visibly indicate unapplied edits.
- Merchant ranking supports clickable descending sort headers for GMV, period growth and rule count, alongside the existing sort selector. Headers and identifiers stay fixed inside intentional table scroll regions. Page sizes remain selectable at 25/50/100, with the verified 50-row default retained for continuity.
- Time aggregation is explicit: Automatic, Day, Week, Month. Automatic uses daily buckets for at most 62 inclusive days, weekly for at most 366, otherwise monthly. Exact calendar boundaries and real transactions are used; periods with no source orders are not filled or interpolated. A single observed bucket renders a compact summary, not a fabricated line.
- Key Insights report supported period movements, complete-scope top-five merchant concentration and delivery reliability. Supporting values, dates, denominators and calculation evidence are available inline. Unsupported comparisons are explained rather than guessed.
- Cohorts retain the separate M0 baseline, exact customer counts, two-decimal percentages and distinction between observed zero and future unobserved months.
- Order drawers retain full-basket amounts and selected-merchant context. A compact language menu inside the drawer lets users translate it without closing it.

## Responsive and accessible behaviour

The intended minimum check set is 1440×1000, 1280×800, 768×1024, 390×844 and 320px narrow mobile. English/Traditional Chinese labels and light/dark surfaces are checked separately. Narrow layouts wrap scope controls and use contained analytical scrolling; data is not removed to fit a smaller viewport.

Motion does not hide valid data or present intermediate numerical counts. Native modal semantics, keyboard boundaries, focus restoration, source-local dates, visible focus and reduced-motion handling remain integral. Automated accessibility results and browser-engine availability are recorded separately in the verification report; they are not a claim of universal accessibility.
