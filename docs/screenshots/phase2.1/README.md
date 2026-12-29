# MerchantIQ — Phase 2.1 screenshots and interactions

Later refinement: [matching appearance and language menus](../appearance-menu/README.md). The captures below retain the original Phase 2.1 baseline.

Representative captures from the running production Docker build. Earlier Phase 1/2 screenshot directories are retained unchanged. Full-page captures may exceed viewport height; native overlays use element captures.

| Capture | Context |
|---|---|
| [English overview, automatic daily aggregation, genuine August insights](01-overview-en-light-day.png) | en-GB · light · 1440×1000 |
| [Weekly observations with keyboard-selected exact value](02-chart-week-inspection.png) | en-GB · light · 1440×1000 |
| [Sidebar language menu and native appearance selector](03-language-and-appearance.png) | en-GB · light · 1440×1000 |
| [Collapsed sidebar with accessible language menu](04-collapsed-language-menu.png) | en-GB · light · 1440×1000 |
| [Full-scope search and visible descending sort indicator](05-merchant-search-sort.png) | en-GB · light · 1440×1000 |
| [Merchant contribution, period comparison, evidence and daily history](06-merchant-detail.png) | en-GB · light · 1440×1000 |
| [Full-basket desktop order drawer with compact language control](07-order-drawer.png) | en-GB · light · 1440×1000 |
| [Cohort identity, retention counts, M0 and observation context](08-customers-en-light.png) | en-GB · light · 1440×1000 |
| [Interactive real status and review distributions](09-fulfilment-en-light.png) | en-GB · light · 1440×1000 |
| [Publication gates, warnings, historical failures and technical evidence](10-quality-en-light.png) | en-GB · light · 1440×1000 |
| [One-day summary without a fabricated trend](11-single-observation.png) | en-GB · light · 1440×1000 |
| [Simulated HTTP 503 with real retry state](12-error-en-light.png) | en-GB · light · 1440×1000 · simulated HTTP error |
| [Traditional Chinese dark appearance, single monthly summary and insights](13-overview-zh-dark-month.png) | zh-TW · dark · 1440×1000 |
| [Chinese monitoring queue, thresholds, samples and incomplete coverage](14-risk-evidence-zh-dark.png) | zh-TW · dark · 1440×1000 |
| [Chinese source warnings with original filenames and failure evidence](15-quality-zh-dark.png) | zh-TW · dark · 1440×1000 |
| [Tablet heatmap with sticky identifiers and bilingual data formatting](16-cohorts-zh-dark-tablet.png) | zh-TW · dark · 768×1024 |
| [Laptop layout with visible lower navigation preferences](17-overview-en-dark-laptop.png) | en-GB · dark · 1280×800 |
| [Chinese zero/unavailable metrics and empty result context](18-empty-zh-mobile.png) | zh-TW · light · 390×844 |
| [Off-canvas glass menu, language and appearance controls](19-mobile-navigation-preferences.png) | zh-TW · light · 390×844 |
| [Full-screen mobile order detail, delivery dates and original items](20-order-mobile-zh.png) | zh-TW · light · 390×844 |
| [320px Chinese historical filter controls and active scope](21-narrow-mobile-filters.png) | zh-TW · dark · 320×844 |

## Interaction recordings

- [Sidebar, bilingual and theme switching, weekly chart, merchant and order drawers](recordings/desktop-workflow.webm)
- [Touch navigation, language/appearance, merchant and full-screen order detail](recordings/mobile-workflow.webm)

[Manifest and hashes](manifest.json) · [Local frame timing](performance.json)

Recordings are silent, real browser interactions. No transactions or KPI responses are fabricated. The error-state capture simulates HTTP 503 only. Regenerate with `node scripts/capture-phase21.mjs`.
