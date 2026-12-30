# MerchantIQ

**Merchant Intelligence & Analytics**

MerchantIQ is an end-to-end analytics platform I am building to explore how ecommerce marketplaces perform across merchants, customers and operational outcomes.

It combines a PostgreSQL analytical warehouse with a Python API and an interactive React workspace, using the Olist Brazilian ecommerce dataset. **Phase 2.1 is complete; the project remains in active development.** The latest published milestone is **v0.2.1**; Phase 2.2 public deployment and release integration are being finalised.

[Live demo](https://merchantiq-two.vercel.app) · [Deployment and security](docs/public-deployment.md)

![MerchantIQ executive overview](docs/images/overview.webp)

## Project overview

Marketplace performance spans several connected questions: which merchants drive GMV, whether customers return, where deliveries fall behind and whether the underlying data is reliable. I built MerchantIQ to explore these questions through the full analytical workflow, from source ingestion and warehouse modelling to metric definitions and an interactive product.

Users can move from overall performance to merchant contributions and complete order baskets, inspect retention cohorts and operational outcomes, and check the evidence behind quality checks and monitoring rules. The workspace is available as a free public demo and through Docker Compose locally.

## Current capabilities

- Executive performance monitoring and merchant rankings, growth and drill-downs.
- Customer cohorts, retention and repeat purchases.
- Fulfilment, cancellations, delivery delays and customer reviews.
- Explainable merchant risk indicators with thresholds and sample sizes.
- Data quality monitoring, reconciliation and ingestion history.
- Interactive daily, weekly and monthly aggregation with exact data tables.
- English and Traditional Chinese, responsive desktop/mobile layouts, and light/dark/system appearance.
- Motion-powered navigation, persisted sidebar groups and reduced-motion support.

## Architecture

```mermaid
flowchart LR
    O[Olist source CSVs] --> P[Python / Polars ingestion]
    P --> R[PostgreSQL raw schema]
    R --> W[SQL analytical warehouse]
    W --> A[FastAPI read-only API]
    A --> U[React / TypeScript workspace]
    P --> Q[Publication gates and run history]
```

Facts have explicit order, item and merchant-order grains. Payments and reviews are reduced to order grain before joining, preventing one-to-many aggregation inflation. Ingestion publishes atomically after validation; failed rebuilds retain the last successful warehouse. [Architecture and ERD](docs/architecture.md) · [Data dictionary](docs/data-dictionary.md) · [KPI definitions](docs/kpis.md).

## Dataset

| Measure | Verified value |
|---|---:|
| Original source CSV files | 9 |
| Historical source orders | 99,441 |
| Source order items | 112,650 |
| Eligible orders | 98,199 |
| Active merchants with eligible contributions | 3,053 |
| Eligible merchandise GMV | BRL 13,494,400.74 |

Purchase records span **4 September 2016–17 October 2018**, with limited coverage in September–October 2018. Eligible orders contain items and are neither cancelled nor unavailable. GMV excludes freight; it is booked merchandise value rather than net revenue.

The [Olist dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Download it from the original source; raw transactions and database files are excluded from this repository. [Provenance](docs/provenance.md) records exact counts, hashes, missing values and limitations. The original code is rights reserved and published for portfolio inspection. The dataset and dependency licences remain separate; see [licensing](docs/licensing.md).

## Getting started

Requirements: Docker with Compose v2, Python 3.12+ for download/tests, Node.js 24+ for frontend development/browser tests, and Git. Run these commands from the repository root with Docker running.

```sh
# Fetch the original nine CSVs into data/raw/.
python3 scripts/download.py

# Create a random local password. This preserves any existing .env.
python3 -c 'import pathlib,secrets; p=pathlib.Path(".env"); p.exists() or p.write_text("POSTGRES_PASSWORD="+secrets.token_hex(20)+"\n")'

# Build images, load the real source and start the application.
docker compose build api web
docker compose up -d db
docker compose --profile tools run --rm pipeline
docker compose up -d --force-recreate api web
```

If Kaggle requires authentication, download the archive from the linked dataset page and extract its nine CSVs directly into `data/raw/`. Keep Kaggle credentials outside the repository. `.env.example` documents the required local variable; do not use its placeholder as a password.

Open the local workspace at **http://localhost:5173** and API documentation at **http://localhost:8000/api/docs**. PostgreSQL binds to loopback on port 55432. These are local development addresses, not public demo links.

To refresh the warehouse, rerun the pipeline command. `docker compose stop` stops services while retaining data. Avoid `docker compose down -v` unless you intend to delete the database volume. Docker Desktop users may need to select their running Docker context first.

### Tests and development

Tests require the original CSVs and an ingested database; they do not substitute generated transactions.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.lock.txt
. scripts/env.sh
.venv/bin/python -m pytest -q

cd frontend
npm ci
npm run build                  # TypeScript checking and Vite production build
npx playwright install chromium
npx playwright test            # Expects the running app on port 5173
cd ..

# The rollback test deliberately records a failed attempt; publish again afterwards.
docker compose --profile tools run --rm pipeline
```

For native development, keep PostgreSQL running, stop the API/web containers to free their ports, then run `.venv/bin/uvicorn backend.app:app --host 127.0.0.1 --port 8000` and `npm run dev` in `frontend/`. Both Vite and production nginx proxy `/api/` to FastAPI.

## Screenshots

Selected views from the real Phase 2.1 production build; only lossless image compression has been applied.

| Merchant detail | Customer retention |
|---|---|
| ![Merchant detail](docs/images/merchant-detail.webp) | ![Customer retention heatmap](docs/images/retention.webp) |

[Data quality](docs/images/data-quality.webp) · [Dark appearance](docs/images/dark.webp) · [Traditional Chinese tablet view](docs/images/bilingual.webp) · [Mobile interface](docs/images/mobile.webp) · [Full screenshot documentation](docs/screenshots/phase2.1/README.md).

## Development progress

Completed:

- Phase 1 — Data Engineering & Analytical Foundations.
- Phase 2 — Product Design & Interactive Workspace.
- Phase 2.1 — MerchantIQ Branding, Internationalisation & Interactive Analytics.

In progress: Phase 2.2 — Public Demonstration & Release Integration. The demo is independently verified; Vercel GitHub authorisation is still required to complete automatic release deployment.

Next: **Phase 3 — Business Intelligence & Decision Support**.

Areas I am exploring include merchant segmentation, GMV movement decomposition, geographic and category-level analytics, richer drill-down workflows and AI-assisted analytical exploration. These are planned directions, not current capabilities.

[Editorial audit](docs/editorial-audit.md) · [Motion and refinement evidence](docs/screenshots/refinement/README.md) · [Verification](docs/phase2.2-verification.md) · [Release notes](docs/releases/v0.2.1.md) · [Design system](docs/phase2.1-design-system.md) · [Frontend architecture](docs/frontend-architecture.md).

## Author

**Mingyu Wang** · [Personal website](https://m1n9yu2002.github.io/) · [GitHub](https://github.com/M1n9yu2002).
