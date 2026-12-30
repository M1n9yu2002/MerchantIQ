# Free public demo — deployment plan

The owner has approved the free deployment under the zero-payment conditions below. Neon Free has been provisioned in Singapore; the public application is being prepared. A public Demo URL is added only after an unauthenticated browser and analytical checks pass.

## Selected topology

Use one **Render Free web service** for FastAPI and the compiled React assets, with **Neon Free PostgreSQL**. Serving both from one origin avoids a second application service and cross-origin configuration. The current nginx/Compose arrangement remains the tested local workflow; `backend.public` provides the separately tested public serving/security boundary for this topology.

Load the original authorised Olist files from the local ingestion pipeline over TLS once, rather than including data in Git, a container image or build artefact. The measured local database is approximately **275 MiB** (288,100,835 bytes), including raw, analytical and operations schemas. This fits the currently advertised 1 GB Neon project allowance, but a rebuild needs additional temporary space and must be measured remotely before publication. Use a separate read-only API role and provider-managed environment secrets.

## Verified free-plan constraints

Checked against the official documentation during Phase 2.2 preparation:

- [Render Free](https://render.com/docs/free): sleeps after 15 minutes without incoming traffic; a wake-up takes around a minute. The filesystem is ephemeral. Free PostgreSQL expires after 30 days, so it is unsuitable for this persistent demo.
- [Neon Free](https://neon.com/pricing): currently 1 GB storage, 100 CU-hours and 5 GB egress per project per month, with no credit card required. Quotas and account eligibility must be checked again when creating the project.
- Render's bandwidth/build allowances and workspace payment settings need inspection before creation. A “Free” instance alone does not establish a hard zero-spend boundary for all workspace usage. Do not attach a payment method or enable a paid tier for this task.

This would be a sleeping portfolio preview, rather than an always-on production service. No keep-alive pings or artificial traffic are proposed. A paused service is preferable to an unapproved charge when a quota is reached.

## Deployment verification gates

Use only the approved free resources after confirming the accounts, regions, quotas and spending controls. Test TLS ingestion, the read-only application role, startup/cold-start behaviour, API health, real analytical snapshots, browser workflows and publicly accessible URLs. Only then add a Live demo link to the portfolio and README. Until then, no public demo URL is displayed.

## Approval and account checks

The owner approved free Render/Neon resources on 30 December 2026, with no payment registration, paid subscription, automatic paid upgrade or recurring charge. The connected Neon organisation reports `free`; it initially had no projects. The owner confirmed Render's **My Workspace** is free Hobby with no payment method; it initially had no services. Both providers support Singapore, selected to keep the API/database close to each other and to Taiwan.

Neon Free enforces its own five-minute scale-to-zero policy; changing that timeout is unavailable on this account. Its Free limits suspend/restrict compute or writes rather than automatically upgrading. Render's documented no-payment behaviour is suspension/build disabling when included allowances are exhausted. No paid workspace feature, card or upgrade has been accepted. The only newly created database project is MerchantIQ, PostgreSQL 16, Singapore, fixed at 0.25 CU with a 1 GiB branch limit.
