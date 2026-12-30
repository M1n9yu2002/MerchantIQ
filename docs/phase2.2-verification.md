# Phase 2.2 verification

## Initial portfolio milestone — v0.2.1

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

Local review: http://localhost:5173 and http://127.0.0.1:4173/merchantiq.html. These are not public demo URLs. The initial proposal was subsequently approved; the public-demo checks below supersede that earlier deployment status.


## Public demonstration candidate

The independently tested public demo is https://merchantiq-two.vercel.app. The current deployment is `04eefcf07165167d0c79f178b3131b8eaf5ca387`, deployment `dpl_DWEFq2EgAWsP61AS9ueXQ6nTpL4T`. It contains the same application code as the first verified `359633f` candidate, with subsequent documentation updates. The latest published release remains v0.2.1. **v0.2.2 is not published while automatic release deployment remains blocked by the Vercel GitHub Login Connection prerequisite.**

- Local Pytest: **58 passed**, 19.50 seconds; the upstream Starlette/AnyIO warning remains.
- Full local Playwright: **50 passed**, 2.5 minutes; TypeScript and production build passed.
- Exact-commit GitHub CI: [successful run](https://github.com/M1n9yu2002/MerchantIQ/actions/runs/52684646455), including real ingestion, backend/browser tests, Vercel configuration and restricted-role Docker checks. The subsequent documentation commit also passed [exact-commit CI](https://github.com/M1n9yu2002/MerchantIQ/actions/runs/52688217074).
- Docker API/web rebuilt and force-recreated successfully; all five local snapshots match the original Phase 2.1 JSON.
- Public candidate: **11 existing browser tests passed** in a fresh unauthenticated session, covering real data, filters, merchant/order detail, cohorts, operations, quality, bilingual preferences, keyboard control, Motion and reduced motion. One earlier run had two navigation failures caused by `ERR_NETWORK_CHANGED` / `ERR_INTERNET_DISCONNECTED`; the complete rerun passed in 1.2 minutes. No application change was made to suppress those failures.
- All five public candidate snapshots exactly match the original Phase 2.1 files, including GMV 13,494,400.74, 98,199 eligible orders, 3,053 active merchants and 99,441 source orders.
- Production and preview reader roles both read 99,441 orders and were denied actual INSERT/DELETE attempts, raw-schema reads, password-catalog reads and schema creation, including after disabling the role's default read-only setting. Public source/dataset paths return 404; HTTP writes return 405.
- Vercel's included WAF limit was tested with a temporary threshold: the first request succeeded and subsequent requests received provider HTTP 429. The final live configuration was restored and inspected at **180 requests/minute/IP**, with no unpublished draft. The separate process budget is not claimed as globally shared.
- Frontend source and styles remain identical to the starting `895c04a` commit. Sidebar geometry, visual treatment, Motion, bilingual behaviour and workspace layout are retained.

### Observed performance

Measured requests enter through `sfo1` in this test network; function telemetry and response headers confirm execution in **sin1** beside Neon Singapore. Results are samples, not a global latency guarantee.

A fresh unauthenticated browser measured five warm full-history overview fetches at **2.145, 1.583, 1.556, 1.523 and 1.616 seconds** (median **1.583 seconds**). Fulfilment measured **0.600 seconds**, cohorts **1.899 seconds**. Successful responses were uncached; no KPI/data cache or additional application-side pool was added. The existing Neon transaction-pooler endpoint is retained.

On those warm overview requests, TLS client connection establishment to the Neon pooler was 29–44 ms, transaction setup/backend checkout 4–10 ms, query round trips 994–1,121 ms and total application time 1,055–1,163 ms. The remaining application time covers routing, row conversion, response serialisation and connection closure; it is not presented as an independently isolated serialisation measurement. Separate read-only EXPLAIN ANALYZE measured approximately **842 ms** and **311 ms** for the two overview SQL statements. Existing date, merchant and customer-identity indexes were retained; complete-history aggregation still reads the selected population.

The earlier 9–13-second samples were from the Mac to remote Neon, rather than a colocated deployed API. A later local sample took 6.908 seconds, including 3.026 seconds connecting, 1.095 seconds in setup and 2.014 seconds in query round trips. This differs from the deployed Singapore measurements. The existing transaction pooler already reuses PostgreSQL backends; another application-side pool was not justified by the observed client setup cost. The role cap applies to backend connections, while transaction advisory slots bound active work.

Natural idle observation had not yet confirmed suspension, so a separately labelled **controlled Neon suspension** was used. The following overview request returned HTTP 200 in **4.095 seconds**: DNS 0.374 seconds, TCP established by 0.568 seconds, TLS by 0.829 seconds, first byte 4.095 seconds. Its database connection phase, including wake-up, was **625 ms**, query round trips 1,912 ms and total application time 2,574 ms. These components are cumulative where indicated; the 625 ms is not claimed as pure Neon wake-up alone. A separate platform-classified cold function invocation took **1,659 ms**; other observations were hot or prewarmed. Startup privilege audits logged **103–124 ms**. Cold application initialisation and database wake-up are distinct observations.

Platform samples reported **200–208 MB peak function memory** and **19–89 ms active CPU** per invocation. Neon remains 0.25 CU with approximately 350.77 MiB stored. Provider usage counters are delayed, rather than a real-time billing statement. No payment registration, paid plan or automatic paid upgrade was accepted. The selected recurring subscription cost is **US$0**; free quota exhaustion can suspend service.

### Remaining release gate

The public demo works independently of the pending Git provider connection. Vercel rejected repository linking because the signed-in account has no GitHub Login Connection. No main-branch auto-deployment has been enabled. The gated release workflow and dedicated production branch are prepared, but end-to-end automatic deployment is not represented as verified. The owner must connect the intended GitHub account/repository before that final verification and v0.2.2 publication.


### Final publication and recovery checks

The final fixed public URL was checked in fourteen fresh-browser page/viewport scenarios: seven analytical/reference workspaces at 1440px in English/light and 390px in Traditional Chinese/dark. They had no unexpected API/browser errors or horizontal document overflow. The existing sidebar, 240/68px geometry, typography, glass treatment and workspace structure remain unchanged.

The bilingual portfolio integration was published at commit `ae27a030c35bbec96d2fbc0d873ea269a9f2a6e1` through its existing [successful Pages workflow](https://github.com/M1n9yu2002/M1n9yu2002.github.io/actions/runs/52688648880). Six public integration scenarios passed; all seventeen public pages at five widths passed **85 checks**, including images, internal links, anchors and document containment. Live demo links appear in both cards and detail pages. The development timeline accurately keeps Phase 2.2 in progress pending automatic release integration; Phase 3 remains planned.

A staged production build was deliberately failed with exit 42. The live alias still resolved to the previous verified deployment. A later verified candidate was promoted, rolled back with the actual Vercel rollback command, and restored. All five original snapshots matched after rollback and after restoration. The database was not migrated, reimported or rolled back.

Billing inspection reports active **Hobby**, balance due **US$0.00**, no overdue balance, and **overage blocked** on each reported allowance. At that checkpoint, usage was 0.00894 active CPU hours / 4, 0.08230 GB-hours / 360, 263 function invocations / 1,000,000, 634 CDN requests / 1,000,000 and 0.00909 GB transfer / 100. These are provider checkpoint values, not final monthly totals. The latest 100 successful function samples ran in sin1 and peaked at **227 MB**; available active CPU samples reached 120 ms, median 20 ms. The provider's delayed Neon counters reported 1,127 CU-seconds (0.3131 CU-hours) and 461,699 egress bytes. Actual database size remained 367,804,416 bytes.

The updated public history scan covered eighteen commits with no Gitleaks finding. A separate check confirmed that known owner, production-reader and preview-reader credentials are absent from the intended public history and tracked working tree. Local verification logs, source CSVs, provider state and credentials remain ignored. v0.2.1 is retained; [v0.2.2 notes](releases/v0.2.2.md) are explicitly a draft until the remaining provider authorisation is completed.


A final lifecycle check confirmed that the reader URL uses Neon's existing transaction-pooler hostname. Two idle PostgreSQL backends had `application_name=pgbouncer` and last statements `COMMIT`; these are provider pool backends, not evidence that a fresh client is still checked out. Client closure, pooled backend reuse and active-work admission are separate controls. Documentation now names that distinction explicitly; no connection URL, pool configuration or analytical code was changed.
