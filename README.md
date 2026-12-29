# MerchantIQ

**Merchant Intelligence & Analytics · 商家智慧分析平台**

Phase 2.1 adds a distinct MerchantIQ identity, English/Traditional Chinese, adaptive real-data temporal aggregation, evidence-backed Key Insights and refined interactions. The physical project path and infrastructure identifiers remain unchanged.

- [Phase 2.1 design system](docs/phase2.1-design-system.md)
- [Interaction system](docs/phase2.1-interaction-system.md)
- [Internationalisation](docs/phase2.1-internationalisation.md)
- [Phase 2.1 verification](docs/phase2.1-verification.md)
- [MerchantIQ screenshots and recordings](docs/screenshots/phase2.1/README.md)

With the production app running, use `node scripts/capture-phase21.mjs` to regenerate the representative Phase 2.1 PNGs, silent WebM recordings, capture manifest and local frame-timing sample. This script preserves earlier screenshot directories.


A functional analytics engineering portfolio for the Uber Eats Analytics Engineer, Data Products role. Real Olist marketplace transactions power executive KPIs, merchant rankings and growth, customer retention, fulfilment analysis, explainable risk rules and quality monitoring. This is a historical ecommerce case study, not Uber Eats or restaurant data.

## Phase 2 product design

The local product now includes a floating collapsible glass sidebar, mobile navigation drawer, light/dark/system appearance, interactive real-data charts, searchable merchant performance, dedicated merchant detail, explainable monitoring evidence and an accessible order drawer. Numerical KPI contracts and the original warehouse/ingestion remain unchanged.

- [Design system and reference audit](docs/phase2-design-system.md)
- [Frontend architecture and additive API notes](docs/frontend-architecture.md)
- [Phase 2 verification](docs/phase2-verification.md)
- [Phase 2 screenshots](docs/screenshots/phase2/README.md) · [Original MVP screenshots](docs/screenshots/README.md)

Run `node scripts/capture-phase2.mjs` with the production app running to regenerate only the Phase 2 screenshots. Runtime dependencies are locked; no raw data or credentials enter Git.

## Local preview

- UI: http://localhost:5173
- API and interactive contracts: http://localhost:8000/api/docs
- Health: http://localhost:8000/api/health

## Reproduce with Docker Compose

Prerequisites: Git, Python 3.12+, Node 24+ for browser tests, Docker Desktop with Compose v2. Run commands from the project root. On this Mac the safe root is `<local-project-root>`. All data and build output stay local. No external publication is needed.

```sh
# On this Mac, before writing:
~/.local/bin/codex-local check "$PWD"

# Generate a local credential once. Do not overwrite an existing .env.
python3 -c 'import pathlib,secrets; p=pathlib.Path(".env"); p.exists() or p.write_text("POSTGRES_PASSWORD="+secrets.token_hex(20)+"\n")'

# Official Olist public download; credentials are not needed for the tested endpoint.
python3 scripts/download.py

docker compose up -d db
docker compose --profile tools run --rm pipeline
docker compose up -d --build --force-recreate api web
```

If the default Docker context cannot reach the engine on this Mac, prefix each command with `docker --context desktop-linux` instead of `docker`. Docker Desktop must be running. Wait for the DB to be healthy; the one-off pipeline depends on that check. If the official endpoint ever requires authentication, sign in to [Kaggle](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), download the original archive, and extract its nine CSVs directly into `data/raw/`. Keep any Kaggle credentials outside this repository. There is no substitute dataset or generated-data mode.

Refresh after replacing the source CSVs:

```sh
docker compose --profile tools run --rm pipeline
```

Refresh acquires a PostgreSQL advisory lock and atomically replaces `raw` and `warehouse`. A failed rebuild rolls back, preserving the previous models. `ops.runs` retains successful manifests and quality results; `ops.attempts` retains attempt status. API queries may wait briefly for the rebuild lock. A terminated process can leave an attempt marked running. The latest successful data remains visible. `data/manifest.json` is a convenient local evidence export; the database manifest is authoritative.

Stop with `docker compose stop`. `docker compose down` retains the named database volume. Do not use `down -v` unless you intend to delete the local database. The archive and source CSVs remain under ignored `data/`.

## Native Python / React development

Keep only the database service in Docker. Stop container `api` and `web` before using the same ports for development.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.lock.txt
. scripts/env.sh
.venv/bin/python -m backend.ingest
.venv/bin/uvicorn backend.app:app --host 127.0.0.1 --port 8000
# Separate terminal:
cd frontend
npm ci
npm run dev
```

The UI dev proxy and production nginx both forward `/api/` to FastAPI. `scripts/local.sh` starts the native API with the Mac-local path check. There is no need to modify system environment files. The Docker PostgreSQL volume is stored in Docker Desktop's local VM; it does not depend on an external disk.

## Verify

Integration tests intentionally require the real source CSVs and an ingested PostgreSQL database. They do not silently skip if data is missing and do not fabricate transactions.

```sh
. scripts/env.sh
.venv/bin/python -m pytest -q
cd frontend
npm ci
npm run build
npx playwright install chromium
npx playwright test
```

Pytest independently recomputes KPIs from CSVs with Polars and exact decimal money, checks all-order totals, merchant scopes, multi-way join inflation, cohorts and repeat purchases, reviews, late deliveries, growth, input validation and failed-load rollback. Browser tests cover filters, reloadable URL state, pagination, merchant/order drill-downs, cohorts, fulfilment, risk explanations, quality evidence, mobile overflow and service errors. Browser tests expect the app at `127.0.0.1:5173`; set `PREVIEW_URL` to use another local port. The rollback test deliberately records a failed attempt; rerun ingestion afterward to leave the latest attempt successful.

## Layout and documentation

- `backend/ingest.py`: Polars profiling, CSV-to-PostgreSQL COPY, quality gates and publication.
- `backend/model.sql`: typed dimensions and item, order and merchant-order facts.
- `backend/app.py`: parameterised, read-only analytical APIs with validated filters.
- `backend/metrics.py`: explainable risk policy, independent of presentation.
- `frontend/src/api.ts`: typed API contracts and cancellable requests.
- `frontend/src/components.tsx`: shared presentation components; `pages/`: modular feature views.
- `frontend/src/styles.css`: central styling tokens and responsive layout.
- [Architecture and ERD](docs/architecture.md)
- [Data dictionary](docs/data-dictionary.md)
- [KPI contracts and filter semantics](docs/kpis.md)
- [Provenance, licensing and actual source counts](docs/provenance.md)
- [Verification report and limitations](docs/verification.md)

## Operating scope

The project is a production-oriented local MVP: decimal measures, enforced model grains, bounded pagination, parameterised queries, transactional publication, durable quality evidence, pinned application dependencies and a production frontend build. It is not configured for public internet exposure: authentication, tenant authorisation, TLS, a least-privilege API database role, remote backup, orchestration, alert delivery, incremental processing and CI deployment are future work. Services bind to loopback; no remote service or GitHub publication is performed. Do not expose the ports publicly without those controls.

Data and derived dataset material are governed by Olist's CC BY-NC-SA 4.0 licence. Use this portfolio noncommercially, attribute Olist and preserve the licence for shared data derivatives. No raw dataset or credentials are committed. There is no refund ledger, merchant name, restaurant identity, margin, commission, campaign exposure or causal attribution in this dataset. See the KPI and provenance documents before interpreting results.
