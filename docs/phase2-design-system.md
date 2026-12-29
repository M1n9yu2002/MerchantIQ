# Phase 2 design system

> Historical baseline documentation. The current product is MerchantIQ; see the Phase 2.1 documentation for current branding and interactions.


Merchant Intelligence Platform remains the product name. The visual system adapts Mingyu Wang's personal portfolio to a working analytics application with its own green palette. It is an independent historical Olist ecommerce portfolio, not an official Uber Eats product or dataset.

## Reference audit

The live [canonical portfolio](https://m1n9yu2002.github.io/zh/) was inspected with Chromium on 2026-12-29. Its published `assets/styles.css`, rendered computed styles and navigation geometry were read directly. No personal-site files were changed. Local audit evidence is retained under ignored `data/phase2-reference/`.

Observed principles:

- SF Pro Display/Text and system fallbacks; approximately 600-weight headings; negative tracking proportional to heading size.
- Generous editorial spacing, aligned sections and fine separators.
- Floating navigation with a translucent surface, a fine light border, `blur(20px) saturate(1.4)` and a 240ms transition.
- Rounded active/link geometry and visible keyboard focus.
- Restrained surface layering. The portfolio's black background, aqua palette, hero scale and marketing structure were not transplanted into the analytics product.

The adaptation uses a vertical floating glass sidebar, compact analytical page titles, large tabular numbers, flat metric strips and contained data surfaces. There are no generated sparklines, ornamental badges, hero illustrations or decorative gradients. Colour, value labels, shapes and text work together so outcomes are not communicated through colour alone.

## Token source

`frontend/src/tokens.css` owns typography, colour, spacing, radii, elevation, glass, motion, breakpoint declarations and chart/status colours. `styles.css` maps those tokens onto reusable components. Media query literals mirror documented breakpoint tokens because native CSS custom properties cannot be used in media query conditions.

| Category | Tokens / values |
|---|---|
| Typography | SF Pro Display, SF Pro Text, Apple/system, Segoe UI, Helvetica Neue, Arial; SFMono-Regular for identifiers/evidence |
| Body / table | 15px body; 13px desktop table; 12px mobile table; 12px supporting text |
| Heading | 600 weight; page title approximately 26–32px; restrained −0.035em tracking |
| Numeric | Tabular numerals globally; prominent metric values; a long-value size prevents currency overflow |
| Spacing | 4, 8, 12, 16, 20, 24, 32, 40, 48px |
| Radius | 8px small, 10px control, 16px analytical panel, 24px glass shell, pill for compact status |
| Sidebar | 240px expanded / 68px collapsed; 16px viewport inset |
| Motion | 140ms controls; 240ms layout; cubic-bezier(.2,.7,.2,1) |
| Glass | 20px blur + 1.4 saturation; approximately 78% white light / 84% deep green dark |
| Elevation | Restrained shadow for glass shell / drawer only; regular analytical panels use surface contrast |
| Breakpoints | 640px mobile controls; 960px navigation drawer; 1280px laptop density; 1600px wide workspace padding |

### Light palette

Canvas `#F5F6F4`, surface `#FFFFFF`, text `#182D2A`, accent `#087F65`, subtle accent `#BDE8D7`, border `#DCE3E0`. Supporting text is `#596C65`. Negative text is deepened to `#AA3434` and warning text to `#805A14` to provide readable small text on light backgrounds. These refine the requested starting colours for accessibility.

### Dark palette

Canvas `#111C19`, surface `#192823`, text `#ECF3EF`, supporting text `#AFC1B7`, accent `#72D4AD`, border `#34483E`. Status text uses lighter red/amber/green counterparts. Glass, chart, heatmap and focus tokens are independently adapted. The heatmap's highest dark bin is deliberately darker so small numerical labels retain contrast.

Appearance is light, dark or system. `mip-appearance` stores the selection locally; system changes are observed without reload. `mip-sidebar-collapsed` stores sidebar geometry. Preferences do not affect data scope or calculations.

## Components and information hierarchy

- **Shell:** Floating sidebar, rounded active states, Lucide icons, resource links, appearance selector, portfolio attribution and a responsive workspace. Icon-only controls retain accessible names and visible hover/focus tooltips. Tab and arrow navigation are supported.
- **Mobile navigation:** A modal off-canvas glass drawer. Navigation is vertical, never a horizontally scrolling menu. Escape, close and outside click dismiss it. Focus returns to the opener; page scrolling is restored.
- **Page heading:** One page-level heading with concise analytical context; the full product wordmark remains in the shell.
- **Metric strip:** Large numbers and restrained separators. Definitions and denominators sit immediately below values. Unavailable ratios remain a dash.
- **Filter toolbar:** Explicit active scope, controlled draft values, apply/reset, and historical presets. Mobile controls expand within the toolbar. Presets reference source history, August 2018 or January–August 2018, never today's date.
- **Tables:** Compact rows, right-aligned numeric columns, sticky merchant/order/cohort identifiers and intentional contained scrolling. Page size and search are applied to the complete merchant scope, not to the displayed page alone.
- **Order drawer:** Full-basket context, original item values, selected-merchant identification and links to merchant detail. A side drawer on desktop and a full-screen detail view on mobile.
- **Documentation:** Secondary resource navigation exposes methodology, original technical references and API contracts. The original project Markdown is available locally, including lineage and the ERD.

## Chart grammar and data integrity

Trend charts render the exact monthly API rows. Readable axes adapt to the container; a metric selector switches GMV/orders, with BRL units explicitly shown. Hover, focus, keyboard arrows and a mobile month selector expose exact values. The original monthly table remains in an expandable accessible view. Missing months are not filled or interpolated.

A hollow marker flags sparse or partial periods. A sparse point means fewer than 30 eligible orders, an explicit display annotation rather than a risk or KPI threshold. Sparse points are not connected to the solid trend line. The known September–October 2018 source tail and final partial month are described in the chart; there is no business-decline claim. Date-boundary months are flagged when only a portion is selected.

Cohorts show M0 separately, preventing the initial 100% baseline from overwhelming subsequent retention. Subsequent bins are printed as 0%, ≤0.1%, ≤0.5%, ≤1%, and >1%; exact cell counts remain available, with percentages displayed to two decimal places. Tiny non-zero values use an explicit lower-bound label rather than rounding to an observed 0%. Observed zero values and unobserved future months use different printed values and a hatch, not colour alone. Arrow-key interaction uses one tab stop instead of hundreds. The legend is a display scale; it does not alter cohort membership or denominators.

Horizontal distributions show original counts and exact shares. Zero counts have no visible filled bar. Table alternatives remain available. Risk type counts come from an additive backend summary over the complete selected merchant scope. A merchant can trigger multiple rules, so those counts are explicitly non-additive.

## Accessibility and states

Visible focus uses a 2px outline with an offset. Native controls retain labels; icon-only controls retain accessible names. Modal drawers trap focus, restore it on dismissal, prevent background scrolling and support Escape. Wide tables are labelled, focusable scroll regions. A skip link reaches the main workspace.

`prefers-reduced-motion` disables layout/control transitions and the loading spinner animation. Loading and error states are live regions; data errors include retry. Scope changes suppress results from the previous request before any new values render. Observed zero, unavailable metrics, empty results and service failures have distinct presentations. Automated WCAG scans and manual keyboard/viewport inspection are recorded in the Phase 2 verification report; automation is not a claim of universal assistive-technology coverage.
