# Public demo deployment

Deployment target: a single Render Free Docker web service and Neon Free PostgreSQL in Singapore. The service exposes the compiled React application and existing FastAPI endpoints on one origin. The local three-service Compose workflow is retained.

## Security boundary

- `deploy/Dockerfile` builds the existing frontend, installs pinned runtime dependencies and runs as UID 10001. Source transactions, ETL code, models, `.env`, Git history and administrative credentials are absent from the final image.
- Only the dedicated `merchantiq_reader` connection goes into Render's `DATABASE_URL`. The owner connection stays in the ignored local deployment secret file with mode 0600 and is used only by the local pipeline/provisioning scripts.
- TLS verifies the Neon certificate and hostname using the CA bundle. There is no disabled-certificate fallback.
- Startup rejects administrative, inherited/broad-read, raw-access, owner, object-creation or table-write privileges. The reader has only connection/schema access and SELECT on analytical/quality tables, read-only transactions, short query/lock/idle-transaction timeouts and a five-connection limit.
- HTTP permits GET/HEAD only. Existing typed filters and parameterised SQL remain intact; public validation errors omit submitted values. Unexpected failures return a generic 503 and log only a request identifier and exception class.
- All API paths share a bounded **120 requests per 60 seconds** process budget and four execution slots. Forwarded IP headers cannot evade this global demo limit. A 429 includes Retry-After. Health/static requests do not spend this budget.
- Trusted hosts, CSP, clickjacking protection, nosniff, referrer and permissions policies apply. Swagger uses a request-specific script nonce. Analytics pages use same-origin assets/API requests. Responses are compressed; hashed assets permit browser caching.

`/healthz` confirms startup readiness, including the compiled frontend and restricted connection checks. It does not continuously query Neon and prevent database sleep. `/api/health` checks actual database connectivity. The public application cannot trigger ingestion or credential provisioning.

## Loading and credentials

Acquire the original Olist files as described in the README. Keep deployment credentials in `data/deployment/secrets.json` (ignored, mode 0600). The owner connection is provided through DATABASE_URL with `REQUIRE_DATABASE_TLS=1` when running the existing local pipeline:

```sh
python -m backend.ingest
python scripts/provision_reader.py
```

Export credentials from a private local environment/file; never put a connection string in shell history, a command argument, Git or a build layer. The provisioning script reads the private local file and writes the reader connection there without printing it. It grants access after the source/model transaction has passed publication gates. After any intentional warehouse rebuild, rerun provisioning before restarting the public service because rebuilt tables have new object identities.

`PUBLIC_ALLOW_LOCAL_DB=1` exists for isolated local/CI verification only; it is not configured on Render. It permits a known local hostname, never a non-TLS remote hostname.

## Controlled deployment and rollback

The `production` branch is the dedicated Render source. The release-promotion workflow accepts an existing published version tag, checks successful `ci.yml` for that exact commit, verifies ancestry on main and advances production with an ordinary push. Main pushes alone do not promote the application. The first candidate is bootstrapped explicitly for the owner's approved initial deployment; v0.2.2 is published only after independent public verification.

Render must have its GitHub source connection authorised for automatic deployments. This is checked against the actual service; a manual-only public repository connection is not represented as automated CI/CD.

Render's health check is `/healthz`. Failed builds/startups must retain the previous live deployment. Roll back through the service's Deploys history to a previously verified deploy, then check `/api/health`, all five analytical snapshots and a fresh unauthenticated browser. No database rollback is required for an application-only release; analytics/schema contracts are unchanged. Do not move tags or force-push production to roll back. Database rebuilds are a separate local operation and are never run by deployment automation.

## Free-plan operation

No paid resources, payment method, autoscaling upgrade or keep-alive traffic are configured. Exhausted quotas can suspend the demo; they are not authorisation to upgrade. The database uses 0.25 CU; Neon Free scale-to-zero is provider-managed at five idle minutes. Render Free sleeps after fifteen idle minutes, so visitors can experience a cold start. Measure cold starts without background browser tabs or artificial pings. API health checks used for one-off verification are not scheduled monitors.

The final report records actual public URLs, release/deploy IDs, observed timings and resource metrics only after verification. Until then the deployment is pending and no Live demo link is claimed.

See [licence review](public-demo-licensing.md), [provider assessment](free-demo-assessment.md) and [KPI definitions](kpis.md).
