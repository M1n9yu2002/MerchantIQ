# Public demo deployment

The Phase 2.2 target is **Vercel Hobby + Neon Free**, both in Singapore (`sin1` / `aws-ap-southeast-1`). Render Free returned HTTP 402 requesting payment information; no Render service or payment method was created. The owner authorised the alternative free deployment.

## Architecture

```mermaid
flowchart LR
    B[Browser] --> V[Vercel HTTPS origin]
    V --> S[React / TypeScript static CDN]
    V --> A[FastAPI Python 3.12 function · sin1]
    A -->|TLS · restricted reader| N[(Existing Neon PostgreSQL 16 · Singapore)]
    L[Local Python / Polars ingestion] -->|Owner credential · TLS| N
```

`backend/vercel.py` exports the existing analytical API through the public security adapter. The supported FastAPI framework preset uses `pyproject.toml`; only pinned runtime dependencies are installed. `scripts/build_vercel.py` compiles the existing React workspace. Its explicit static mount is promoted to the CDN using `tool.vercel.fastapi.static.cdn=true` and `exclude=true`; static assets need no database or API authorisation. Security headers for these public files are set in `vercel.json`. The local Compose/nginx workflow and Docker public adapter are retained.

Source CSVs, `.env*`, local provider state, caches, tests and ETL modules are excluded from the Vercel upload. Function exclusions additionally remove frontend source, scripts and screenshots. No ingestion, migration or warehouse rebuild runs during application deployment.

## Credentials and boundaries

- Production uses `merchantiq_reader`; preview uses a separate `merchantiq_preview` role against the same historical warehouse. Both are non-admin, have no memberships or raw-schema access, and receive only CONNECT, analytical/ops USAGE and SELECT.
- `DATABASE_URL` is a provider Secret scoped separately to production and preview. Owner credentials stay local in an ignored mode-0600 file. No database credentials are supplied to React.
- Role defaults enforce read-only transactions, a 15-second statement timeout, five-second lock timeout, 30-second idle-transaction timeout and five PostgreSQL backend connections per role. Startup audits actual privileges and fails closed for broad/admin credentials.
- TLS verifies the remote hostname and certificate chain. The existing Neon transaction-pooler endpoint is retained. Fresh application client connections close after each response; PgBouncer can retain idle backend connections for reuse. No additional application-side pool is added. The five-connection role limit bounds PostgreSQL backends, rather than every client accepted by the pooler; transaction advisory slots separately bound active database work across instances.
- `PUBLIC_DATABASE_SLOTS=4` uses PostgreSQL transaction advisory locks to cap analytical work **across function instances**. Locks release on commit, rollback or disconnection. The existing publication lock and all analytical SQL remain unchanged.
- The process-local request budget is 120 API requests per minute with four in-process request slots. It is **not** a distributed rate limit. Vercel's included Hobby WAF rule applies 180 `/api/` requests per minute per IP, counted by the provider per edge region; automatic DDoS protection also applies. No paid security add-on is enabled.
- HTTP writes are rejected, filters are typed and bounded, SQL parameters remain bound, and unexpected failures return generic errors. No HTTP ETL/admin route exists.
- Successful API responses expose aggregate `Server-Timing` values for client connection to the pooler, transaction setup/backend checkout, query round trips and total application time; no SQL or credentials are exposed. Query timings include client/server transport, rather than claiming pure database execution time.

`PUBLIC_ALLOW_LOCAL_DB=1` is only for isolated CI/local checks. It is never configured remotely. Health readiness does not ping or wake Neon on every request; `/api/health` checks the actual database when requested. There are no scheduled keep-alive pings.

## Controlled releases

The existing verification workflow runs real-data ingestion, Pytest, TypeScript/build, Playwright and a restricted-role Docker smoke test. `scripts/promote_demo.py` permits only a published exact version tag with successful verification CI and ancestry on main. It advances `production` with an ordinary push. Vercel's Git production branch must be `production`; `vercel.json` disables automatic deployments from every other branch. Main pushes cannot replace the demo.

The initial candidate is deployed through authenticated CLI with production variables and `--prod --skip-domain`, independently checked, then explicitly promoted. Subsequent released commits build from the gated branch. A failed build leaves the previous deployment serving. Provider Git authorisation is a separate account prerequisite; an unconnected repository must not be described as working automated deployment.

To deploy a candidate manually, first ensure the checkout is the intended CI-verified commit and the linked project is correct:

```sh
vercel deploy --prod --skip-domain
# Verify the returned unique URL, snapshots and fresh browser workflows.
vercel promote <verified-deployment-url>
```

To roll back, use `vercel rollback <previous-verified-deployment-url>` in the same project/scope, then verify the five snapshots and fresh browser again. Keep the failed deployment for diagnosis. Do not rewrite tags, force-push or rebuild the database for an application-only rollback. Vercel Hobby rollback eligibility must be checked against its actual deployment history; retain the previous verified production deployment.

## Free operation

Hobby is intended for personal noncommercial work. This demo has no paid access, ads or client service. The account reports active Hobby; no payment information, paid plan, automatic paid upgrade or metered add-on has been accepted. Included Hobby quotas are hard limits, not permission to upgrade: published allowances include 100 GB transfer, 1 million function invocations, four active CPU hours and 360 GB-hours of provisioned memory per month. The project uses a single function region and a 30-second execution limit.

Neon remains Free at 0.25 CU, with a 1 GiB branch limit and provider-managed five-minute idle suspension. The measured existing database is 367,804,416 bytes (350.77 MiB). Free allowances can pause or restrict the demo; it is not an always-on service. Check provider dashboards for current usage rather than extrapolating a few verification requests into a monthly capacity guarantee.

[FastAPI support](https://vercel.com/docs/frameworks/backend/fastapi) · [Hobby limits](https://vercel.com/docs/plans/hobby) · [Function limits](https://vercel.com/docs/functions/limitations) · [WAF rate limits](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) · [Neon pooling](https://neon.com/docs/connect/connection-pooling) · [Neon pricing](https://neon.com/pricing) · [Dataset demonstration use](public-demo-licensing.md).
