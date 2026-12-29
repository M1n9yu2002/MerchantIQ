# Free public demo — assessment only

No hosting service or external database has been created. Deployment requires the author's confirmation, following the instruction to evaluate a free option first. The public source repository and portfolio are separate from an application demo.

## Proposed small deployment

Use one **Render Free web service** for FastAPI and the compiled React assets, with **Neon Free PostgreSQL**. Serving both from one origin avoids a second application service and cross-origin configuration. The current nginx/Compose arrangement remains the tested local workflow; a small, separately tested static-file serving adapter would be required for this hosting topology.

Load the original authorised Olist files from the local ingestion pipeline over TLS once, rather than including data in Git, a container image or build artefact. The measured local database is approximately **275 MiB** (288,100,835 bytes), including raw, analytical and operations schemas. This fits the currently advertised 1 GB Neon project allowance, but a rebuild needs additional temporary space and must be measured remotely before publication. Use a separate read-only API role and provider-managed environment secrets.

## Verified free-plan constraints

Checked against the official documentation during Phase 2.2 preparation:

- [Render Free](https://render.com/docs/free): sleeps after 15 minutes without incoming traffic; a wake-up takes around a minute. The filesystem is ephemeral. Free PostgreSQL expires after 30 days, so it is unsuitable for this persistent demo.
- [Neon Free](https://neon.com/pricing): currently 1 GB storage, 100 CU-hours and 5 GB egress per project per month, with no credit card required. Quotas and account eligibility must be checked again when creating the project.
- Render's bandwidth/build allowances and workspace payment settings need inspection before creation. A “Free” instance alone does not establish a hard zero-spend boundary for all workspace usage. Do not attach a payment method or enable a paid tier for this task.

This would be a sleeping portfolio preview, rather than an always-on production service. No keep-alive pings or artificial traffic are proposed. A paused service is preferable to an unapproved charge when a quota is reached.

## Approval and verification before deployment

After owner approval, confirm both accounts, region choices, free quotas and spending controls; create only the named free resources. Test TLS ingestion, the read-only application role, startup/cold-start behaviour, API health, real analytical snapshots, browser workflows and publicly accessible URLs. Only then add a Live demo link to the portfolio and README. Until then, no public demo URL is displayed.
