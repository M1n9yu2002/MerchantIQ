# Architecture

```mermaid
flowchart LR
    K[Official Olist Kaggle archive] --> D[Local ignored data/raw]
    D --> P[Python + Polars\nprofile, keys, hashes]
    P --> R[(PostgreSQL raw\noriginal CSV fields)]
    R --> T[SQL transformation\npre-aggregate items and payments\nselect one review per order]
    T --> W[(PostgreSQL warehouse\nconstrained dimensions and facts)]
    W --> Q[Quality gates + reconciliation]
    Q --> O[(ops runs + attempts\nmanifest and checks)]
    W --> A[FastAPI\nvalidated scopes and KPI queries]
    A --> N[nginx / Vite proxy]
    N --> U[React + TypeScript\nfilters, tables and drill-downs]
    C[Docker Compose\nlocal runtime] -.-> W
    C -.-> A
    V[Pytest independent CSV oracles\nPlaywright browser workflows] -.-> A
    V -.-> U
```

The public demo uses the same warehouse and analytical routes: Vercel serves compiled React assets from its CDN and FastAPI from a Python function in Singapore, with a TLS-verified restricted connection to the existing Neon Free database. Preview and production use separate reader roles. Ingestion remains local. The [deployment architecture](public-deployment.md) describes serverless boundaries, rate limits and release promotion; Compose remains the local workflow.

The raw and warehouse rebuild is one transaction. API transactions are read-only and take a shared advisory lock against ingestion, keeping multi-query responses on one published version. Invalid source keys, failed foreign keys or failed reconciliation abort publication. Attempts are written separately so failed loads remain observable. Polars performs source parsing, key validation and missing-value profiling; SQL owns the dimensional model and analytical aggregations. React renders API results and formats numbers; it does not calculate GMV, eligibility, risk, cohort membership or growth. The cohort heatmap formats returned counts as retention percentages.

Money is `numeric(14,2)` in stored facts, with PostgreSQL numeric arithmetic for derived ratios. JSON numbers are converted for UI display; exact reconciliation happens in PostgreSQL and Decimal/Polars tests, never by browser floating point equality. Source timestamps have no declared timezone: they are kept as source-local, timezone-naive values. Operational load timestamps are UTC-aware.

# ERD

```mermaid
erDiagram
    DIM_CUSTOMER ||--o{ FACT_ORDER : customer_id
    FACT_ORDER ||--o{ FACT_ITEM : order_id
    DIM_MERCHANT ||--o{ FACT_ITEM : merchant_id
    DIM_PRODUCT ||--o{ FACT_ITEM : product_id
    FACT_ORDER ||--o{ FACT_MERCHANT_ORDER : order_id
    DIM_MERCHANT ||--o{ FACT_MERCHANT_ORDER : merchant_id
    DIM_CUSTOMER {
      text customer_id PK
      text customer_unique_id "Repeat-purchase identity"
      text city
      text state
    }
    DIM_MERCHANT {
      text merchant_id PK
      text city
      text state
    }
    DIM_PRODUCT {
      text product_id PK
      text category_pt
      text category_en
    }
    FACT_ORDER {
      text order_id PK
      text customer_id FK
      timestamp purchased_at
      text status
      numeric item_value
      numeric freight
      numeric payment_value
      int review_score "Selected review only"
      boolean eligible
      boolean late "Nullable observation"
    }
    FACT_ITEM {
      text order_id PK,FK
      int item_number PK
      text merchant_id FK
      text product_id FK
      numeric price
      numeric freight
    }
    FACT_MERCHANT_ORDER {
      text order_id PK,FK
      text merchant_id PK,FK
      numeric item_value
      numeric freight
      int items
    }
```

Payments are many per order and reviews may also be many per order. They are reduced to order grain before entering `fact_order`. Merchant-order rows are aggregated only from items. Queries first select merchant contributions, then produce one scoped row per order; order metrics are never calculated by counting an item/payment/review join. Orders without items are preserved for global fulfilment, but cannot be assigned to a merchant. Product translations join on a validated unique category key. Geolocation is profiled and retained raw only: repeated postal prefixes must not be joined directly into facts.

A full rebuild is appropriate for this bounded historical source. At larger scale, replace it with partitioned staging, incremental watermarks, explicit late-arrival handling and versioned publication while preserving the same grain and metric contracts. There is no scheduler or external alert integration in this MVP.
