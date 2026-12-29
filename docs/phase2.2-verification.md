# Phase 2.2 verification — v0.2.1

Phase 2.1 remains the completed product milestone. Phase 2.2 prepares its public portfolio release with editorial refinement, Motion navigation, persistent disclosures, documentation and CI. No Phase 3 features or public backend deployment are included.

## Executed checks

| Check | Result |
|---|---|
| Real-data Pytest | **42 passed**, 17.41s; one upstream Starlette/AnyIO deprecation warning |
| Complete Playwright suite on rebuilt Docker application | **50 passed**, approximately 2.6 minutes; Chromium |
| TypeScript and Vite production build | Passed |
| Docker API/web build and forced recreation | Passed; API version 0.2.1 |
| Latest real-data ingestion | Succeeded after rollback tests; failed-attempt history retained |
| Baseline analytical snapshots | All five exactly unchanged |
| Portfolio static production build | Passed |
| Portfolio full-site checks | **85 page/viewport combinations**: 17 pages × five widths, loaded images, internal links and no document overflow |
| MerchantIQ portfolio integration | Six bilingual scenarios at 1440, 390 and 320px; card/detail routes, status, source statistics and language switching |
| Refinement captures | 20 paired locale/theme/viewport states; overview plus navigation; shell geometry and glass preserved |
| Motion-only resting comparison | Ten pixel-identical before/after states, explicitly before later group/editorial changes |
| Navigation recordings | Four silent desktop/mobile ordinary/reduced-motion videos |
| Runtime npm audit | Zero reported vulnerabilities |

Backend checks cover grain, one-to-many join inflation, missing values, uniqueness, references, monetary reconciliation, cohorts, risk rules and atomic rollback. No analytical Python/SQL changed. The five JSON snapshots cover full/scoped overview, scoped merchant ranking, fulfilment and cohorts. They retain 99,441 source orders, 98,199 eligible orders, 3,053 active merchants and BRL 13,494,400.74 eligible merchandise GMV. Nine source CSVs contain 112,650 items and 1,550,922 total source rows.

Browser checks include data/filter workflows, exact chart tables, keyboard interaction, responsive layouts down to 320px, bilingual/theme persistence, automated accessibility scans, interrupted sidebar/menu/drawer transitions and persistent group disclosures. No unexpected browser errors were observed in the recorded interactions or portfolio integration checks. These are local Chromium checks, not claims of exhaustive real-device or cross-browser coverage.

## Interaction and rendering

The official pinned `motion` package is imported through `motion/react`, compatible with the installed React and TypeScript versions. `MotionConfig reducedMotion="user"` and explicit reduced-motion transitions disable physical/custom-width animation when requested. Central spring/timing tokens cover the indicator, sidebar, menus, disclosures and drawer. Routes change immediately; charts/tables do not receive global layout/scale animations.

The final local frame sample covered overview and the 50-row merchant table, ordinary and reduced motion, with four toggles in each sample. All p95 intervals were 16.7–16.8ms, none exceeded 50ms, and no document overflow, analytical scaling or API refetch occurred during toggles. This is a local Mac/Chromium sample. Source measurements are linked in the screenshot records.

The main JavaScript bundle grew from approximately 349 kB raw / 105 kB gzip before Motion to approximately 457 kB raw / 145 kB gzip, with about 18 kB gzip in additional lazy layout chunks. This is an intentional dependency cost for shared layout/presence behaviour, rather than a claimed performance improvement. Vite's gzip report and the earlier baseline measurement use slightly different compression settings; treat rounded comparisons accordingly.

## Design and editorial scope

The vertical sidebar position, **240/68px** widths, palette, fonts, glass material, mark, icons, lower preferences, responsive breakpoints and workspace structure are preserved. The later approved Workspace / Analytics / Monitoring / Resources groups intentionally change internal hierarchy and leaf positions in expanded navigation. Full pages after copy/group cleanup are not claimed to be pixel-identical. [Editorial audit](editorial-audit.md) explains deletion choices and retained interpretive limits.

The existing portfolio is a static bilingual site, using its original content model, shared components and per-page Chinese localisation. English remains at root and Chinese under `/zh/`; the existing `main`-triggered GitHub Pages workflow remains unchanged. Qualifications, study/award dates, research figures, coursework context and source citations are retained. The original English CV is not silently regenerated.

## Publication and provenance

The author selected rights-reserved portfolio inspection for original code and approved sanitising personal/local metadata from the intended public history while retaining recoverable original local history. [Publication audit](publication-audit.md) records the publication security checks; [licensing](licensing.md) separates original code from Olist CC BY-NC-SA 4.0 data-bearing images and third-party dependencies.

README startup, environment creation/preservation, official dataset placement, Compose ingestion/startup, API documentation and test commands were checked against the actual implementation. The original authorised Olist archive/source hashes remain unchanged. Tests intentionally record failed ingestion attempts; the pipeline is rerun afterwards without deleting that evidence.

[Before/after captures](screenshots/refinement/README.md) · [Motion recordings](screenshots/motion-navigation/README.md) · [Portfolio captures](screenshots/portfolio/README.md). Selected Phase 2.1 portfolio/README images are losslessly compressed and byte-checked against their sources. Local scanner logs, test output and baseline JSON remain ignored under `data/`.

Local review: http://localhost:5173 and http://127.0.0.1:4173/merchantiq.html. These are not public demo URLs. A [free-demo proposal](free-demo-assessment.md) is assessed separately and awaits owner approval before any hosting/database creation.
