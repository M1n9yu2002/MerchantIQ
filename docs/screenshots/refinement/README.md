# Editorial and navigation refinement

Paired production captures use the same real August 2018 selection, viewport and device scale. `before/` is the initial Motion integration, before the newly authorised groups and visual/editorial cleanup. `after/` is the final grouped navigation and refined application.

Each width (1440, 1280, 768, 390 and 320px) has English/Traditional Chinese × light/dark variants, with a full-page overview and a navigation capture: **80 images** in total. Heights are 1000px for desktop/laptop, 1024px for tablet and 844px for mobile. Narrow navigation captures show the existing off-canvas drawer.

| Example | Before | After |
|---|---|---|
| Desktop overview | [WebP](before/1440-en-GB-light-overview.webp) | [WebP](after/1440-en-GB-light-overview.webp) |
| Desktop sidebar | [WebP](before/1440-en-GB-light-navigation.webp) | [WebP](after/1440-en-GB-light-navigation.webp) |
| Chinese dark mobile | [WebP](before/390-zh-TW-dark-navigation.webp) | [WebP](after/390-zh-TW-dark-navigation.webp) |
| Narrow mobile | [WebP](before/320-en-GB-light-overview.webp) | [WebP](after/320-en-GB-light-overview.webp) |

[Before manifest](before/manifest.json) · [After manifest](after/manifest.json) · [Shell geometry comparison](geometry-comparison.json) · [Lossless image manifest](image-manifest.json) · [Final local frame sample](performance-after.json).

All 20 comparisons preserve the sidebar/drawer outer geometry, glass filter, border, radius and workspace position; none has horizontal document overflow. Editorial and group changes intentionally alter internal content, so these are not pixel-identical full pages. The earlier [Motion-only comparison](../motion-navigation/README.md) isolates and verifies that narrower change separately.

Captured by Playwright with `node scripts/capture-refinement.mjs before|after`. Run the optional Pillow helper `python scripts/optimise-refinement-images.py` after capture. PNGs were converted to lossless WebP and decoded pixels compared before removing temporary PNGs. The image manifest records both byte sizes and final hashes. Data-bearing screenshots are derived from the Olist dataset under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); see [licensing](../../licensing.md).
