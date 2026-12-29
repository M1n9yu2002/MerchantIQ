# Motion navigation verification

These paired captures isolate the initial Motion integration against the initial release-preparation baseline, before the subsequently requested collapsible groups and site-wide editorial/visual refinement. All ten resting images are pixel-identical at their original viewport dimensions. The sidebar remains 240px expanded / 68px collapsed; the workspace, palette, glass, borders, mark and controls are unchanged in this isolated comparison.

| State | Before | Motion |
|---|---|---|
| Desktop English light, 1440×1000 | [PNG](before/desktop-en-light.png) | [PNG](after/desktop-en-light.png) |
| Collapsed English light | [PNG](before/collapsed-en-light.png) | [PNG](after/collapsed-en-light.png) |
| Desktop Chinese dark | [PNG](before/desktop-zh-dark.png) | [PNG](after/desktop-zh-dark.png) |
| Collapsed Chinese dark | [PNG](before/collapsed-zh-dark.png) | [PNG](after/collapsed-zh-dark.png) |
| Laptop English light, 1280×800 | [PNG](before/laptop-en-light.png) | [PNG](after/laptop-en-light.png) |
| Tablet Chinese dark drawer, 768×1024 | [PNG](before/tablet-zh-dark.png) | [PNG](after/tablet-zh-dark.png) |
| Mobile English light drawer, 390×844 | [PNG](before/mobile-en-light.png) | [PNG](after/mobile-en-light.png) |
| Mobile Chinese dark drawer | [PNG](before/mobile-zh-dark.png) | [PNG](after/mobile-zh-dark.png) |
| Desktop language selector | [PNG](before/language-en-light.png) | [PNG](after/language-en-light.png) |
| Mobile appearance selector | [PNG](before/appearance-zh-dark.png) | [PNG](after/appearance-zh-dark.png) |

[Pixel comparison](resting-comparison.json) · [Original geometry/manifest](before/manifest.json) · [Motion geometry/manifest](after/manifest.json) · [Frame sample before](performance-before.json) · [Frame sample after](performance-after.json).

Frame sampling covers Overview and the 50-row merchant table, each with ordinary and reduced motion: 120 timestamps / 119 frame intervals and four collapse/expand interactions per sample. Before and after p95 intervals were 16.7–16.8ms, with no interval above 50ms, horizontal document overflow or analytical refetch during toggles. Tables/charts receive no scale transform. The observed extra resize notifications match the longer sidebar duration (260ms versus 240ms). This is a local Mac/Chromium sample, not a universal performance claim.

Regenerate paired states with `node scripts/capture-navigation.mjs before|after`; use an unchanged baseline server when recreating “before”. `node scripts/measure-navigation.mjs before|after` records the corresponding local timing sample. Data-bearing images retain the Olist attribution and terms in [licensing](../../licensing.md).

## Final interaction recordings

Short, silent WebM recordings show the final production application after the separately authorised disclosure groups and copy cleanup:

- [Desktop](recordings/desktop.webm): routes, three group disclosures, repeated 240/68px toggles, language and appearance selectors, Chinese/dark state and keyboard disclosure.
- [Mobile](recordings/mobile.webm): off-canvas navigation, groups, locale/theme menus and Escape dismissal/reopening.
- [Desktop reduced motion](recordings/desktop-reduced.webm).
- [Mobile reduced motion](recordings/mobile-reduced.webm).

[Recording manifest](recordings/manifest.json). Regenerate with `node scripts/record-navigation.mjs`. Videos contain system-rendered UI only, no music or narration. [Final refinement captures](../refinement/README.md) document the later changes without conflating them with the Motion-only pixel comparison.
