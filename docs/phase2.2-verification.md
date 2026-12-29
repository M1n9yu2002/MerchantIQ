# Phase 2.2 — release preparation and portfolio integration

This is a local release-candidate report. Public publication is held for the author's code-licence and historical-metadata decisions, as required by the publication instructions. No Phase 3 feature development, public backend deployment or paid provisioning was performed.

## Baseline and scope

The supplied Phase 2.1 baseline was `c8a237d`. The actual current baseline also includes `fdca1d8`, the approved matching appearance/language menu refinement; that functionality is retained. MerchantIQ work is isolated on `phase2.2/release-and-portfolio`. The existing portfolio uses `feat/merchantiq-portfolio`, based on current `origin/main` (`042f28e`).

The release candidate is version **0.2.1** in API metadata and the frontend package/lockfile. [Release notes](releases/v0.2.1.md) describe the completed Phase 2.1 milestone and subsequent editorial/publication refinements. There is no tag or public release yet; these follow final approval and commit validation.

## Changes prepared

- Replaced the recruitment-specific README with concise British English explaining the business questions, implemented capabilities, real source/eligible statistics, actual architecture, setup, tests and development plan.
- Added an environment example, broader data/credential/export exclusions, portable startup helper and separate dataset/code/third-party licensing guidance. MIT is recommended, not applied.
- Selected seven actual Phase 2.1 production screenshots. Lossless WebP compression preserves decoded pixels exactly while reducing total size by about 66%. Three images are embedded in the README; the remaining selected views and full screenshot documentation are linked.
- Simplified English/Traditional Chinese product copy, key findings, calculation links, empty/error states and ordinary footer text. Detailed error text is expandable. Independent-project identity and interpretive cautions remain accessible in Methodology.
- Translated risk-rule table labels and the review threshold, corrected the customer-count header to 顧客數, and labelled retention offsets 第 1 月、第 2 月, etc. M0 remains a separate baseline.
- Added granularity-specific day/week/month descriptions and explicit full-selected/partial-selected/partial-source week context. Limited September–October 2018 source coverage remains visible, including single-observation scopes. No facts, eligibility, denominators, rule thresholds or analytical SQL changed.
- Extended the existing portfolio's content model, preview renderer, static build and per-page Traditional Chinese localisation. MerchantIQ is an independent project in active development with Phase 2.1 completed and Phase 3 next. Cards/detail pages use actual screenshots and the existing visual hierarchy, navigation, palette and responsive patterns. No live-demo URL is displayed.

## Existing website architecture and publication workflow

Verified remote: `https://github.com/M1n9yu2002/M1n9yu2002.github.io.git`, already public. Default branch: `main`; local/remote base was clean and aligned before work. GitHub Pages uses the existing `.github/workflows/deploy-pages.yml`: Node 22, `npm ci`, static build to `dist/`, upload and deploy through official Pages actions on a `main` push. The workflow is unchanged. The validated local integration commit is `71c0786`; it has not been pushed.

The site uses a shared English content model (`src/content.mjs`), reusable static HTML components and per-page Traditional Chinese localisation modules. English pages live at the root; Chinese pages live under `/zh/`, with existing reciprocal language navigation and canonical/alternate metadata. New output paths follow that structure:

| Location | English | Traditional Chinese |
|---|---|---|
| Project card | `/#merchantiq` (inside Work) | `/zh/#merchantiq` |
| Detail page | `/merchantiq.html` | `/zh/merchantiq.html` |

The planned GitHub project link is `https://github.com/M1n9yu2002/MerchantIQ`. Authenticated enumeration and direct lookup confirm it does not yet exist. No duplicate or visibility change was made. The new portfolio pages and repository currently return 404 publicly because publication is held; they are not claimed as live links.

## Executed validation

| Check | Result |
|---|---|
| Full real-data Pytest | **42 passed**, 16.65s; one upstream Starlette/AnyIO deprecation warning |
| Final complete Playwright on the new Docker production build | **43 passed**, 2.5 minutes; Chromium |
| New editorial/localisation/week-context tests on production | **2 passed**, 4.4s; included in the full suite |
| Existing workflow regression after copy updates | **4 passed**, 4.8s; included in the full suite |
| TypeScript `tsc -b` and Vite build | Passed; version 0.2.1 |
| Docker API/web image build and forced recreation | Passed; served JS asset verified against new build; API reports 0.2.1 |
| Latest real ingestion | Succeeded; prior failed-attempt history retained |
| Original analytical API snapshots | All five exactly equal |
| Portfolio static build and browser verification | Passed; six scenarios across both languages at 1440/390/320px, zero unexpected console/page errors |
| README environment creation/preservation, relative documentation links and actual startup/pipeline commands | Verified against local project; acquisition helper unchanged and original authorised source hashes/counts retained |
| Image optimisation | Seven lossless WebP images, decoded RGBA pixels identical; six portfolio copies byte-identical |
| Production runtime npm audit | Zero reported vulnerabilities |
| Gitleaks original history, staged changes and tracked text | No credentials detected; historical personal metadata remains a publication gate |

Initial Docker installs encountered registry connection/idle errors. A cache-backed install with bounded concurrency and explicit retry/timeouts completed successfully; the runtime audit is performed separately from the image build. Initial browser runs exposed assertions for old copy, which were updated. A concurrent test-artifact collision was avoided in the final complete run by using a dedicated output directory. Only the successful final production run is counted above. Native preview smoke checks are not presented as Docker verification.

Executed logs and scanner evidence are retained locally under ignored `data/phase2.2/` (`pytest.log`, `browser-release.log`, `docker-build-cached.log`, `portfolio-browser-final.log`, scanner JSON/logs).

The original five JSON snapshots (full/scoped overview, scoped merchants, fulfilment and cohorts) compare exactly to the saved Phase 2 baseline. Full-history eligible GMV is BRL 13,494,400.74, eligible orders 98,199, active merchants 3,053 and all source orders 99,441. The source remains nine files, 112,650 items and 1,550,922 rows. `backend/model.sql` and `backend/ingest.py` are unchanged from the baseline.

The existing real-data tests cover grain, join inflation, missing values, uniqueness, referential integrity, money, cohorts, risk rules and atomic-publication rollback. The deliberate failed-load attempt is retained; ingestion is rerun afterwards to leave the latest attempt successful.

The portfolio's six browser scenarios cover both languages at 1440, 390 and 320px. They check card metadata, real image loading, language navigation, detail-page content, current/next milestones, source statistics, contained overflow, all local detail-page links, absence of localhost/demo links and zero unexpected console/page errors. Screenshots were also inspected visually. A standalone check is reproducible from MerchantIQ with `PORTFOLIO_URL=http://127.0.0.1:4173 node scripts/verify-portfolio.mjs` after building/serving the existing portfolio.

External checks confirm the verified author profile, existing portfolio homepages, official Kaggle source and CC licence URL are accessible. The new repository/detail URLs are held/unpublished. No public verification is claimed for them.

## Publication gates and review

[Publication audit](publication-audit.md) records the full-history inventory and scanner results. No credential or raw-dataset leak was detected. Four historical commits contain an institutional author email, and six historical files contain local absolute paths; these historical disclosures have not been rewritten. Current source files are portable, and new commits use the verified GitHub noreply address.

The author must select the code licence and approve either retaining that historical metadata publicly or preparing a sanitised public history. No forced update or silent history rewrite is performed. After those decisions, rerun final scans, validate the release commit, publish the intended repository/tag/prerelease, and deploy the portfolio via its existing workflow.

Local app review: http://localhost:5173. Local portfolio: http://127.0.0.1:4173/merchantiq.html and http://127.0.0.1:4173/zh/merchantiq.html. These review addresses are not public application demos.
