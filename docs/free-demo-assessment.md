# Free public demo assessment

The owner authorised a free personal portfolio demo, with no payment registration, paid subscription, automatic upgrade or unapproved recurring charge. Render Free rejected service creation with HTTP 402 requesting payment information. No Render service was created and no retry with a card or paid plan is authorised.

The approved alternative is **Vercel Hobby + the existing Neon Free database**, both with application compute in Singapore. No database project, branch or dataset is recreated. This is a noncommercial personal demonstration, without advertising, payment or paid access; Olist's data licence remains separate from the source-code notice.

## Account and quota checks

The authenticated Vercel workspace reports `hobby`, `active`. No plan upgrade, payment registration, spend-management purchase, Priority/security add-on or paid resource was accepted. Hobby cannot purchase additional usage; exhausted allowances can pause the demo. Current published monthly allowances include 100 GB transfer, one million function invocations, four active CPU hours and 360 GB-hours of provisioned memory. The configuration selects one function region, `sin1`, and a 30-second request maximum. Automatic DDoS protection and one included Hobby WAF rate-limit rule are used; no paid security feature is enabled.

The existing Neon organisation reports Free. PostgreSQL 16 remains in `aws-ap-southeast-1`, fixed at 0.25 CU, with provider-managed five-minute idle suspension and a 1 GiB branch limit. The actual database size after the original import is **367,804,416 bytes (350.77 MiB)**. Its original nine source hashes and all five analytical snapshots are retained. The public application receives a restricted reader credential; preview has a separate reader role. Both use the existing Neon transaction pooler; no additional application pool is introduced. Owner access and ingestion stay local.

The expected recurring subscription cost is **US$0**, subject to staying on the selected free plans. A free quota is a capacity limit, not an authorisation to purchase more capacity. No scheduled keep-alive traffic is configured. Cold starts, database wake-up and quota suspension remain material demo limitations.

## Release gates

The application must pass real-data tests, build/startup checks, all five original snapshots and a fresh unauthenticated browser before being linked as a live demo. Release promotion requires successful exact-commit CI and a published version tag. Git provider authorisation and the production branch setting must be inspected on the actual project; a CLI deployment alone does not establish working automated deployment.

The [deployment guide](public-deployment.md) records architecture, security, controlled deployment and rollback. The [licensing review](public-demo-licensing.md) records the intended Olist demonstration use. [Verification](phase2.2-verification.md) records executed checks separately from planned work.

Sources checked during deployment: [Vercel FastAPI](https://vercel.com/docs/frameworks/backend/fastapi), [Hobby plan](https://vercel.com/docs/plans/hobby), [function limits](https://vercel.com/docs/functions/limitations), [function regions](https://vercel.com/docs/functions/configuring-functions/region), [WAF pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing), [Neon pricing](https://neon.com/pricing).
