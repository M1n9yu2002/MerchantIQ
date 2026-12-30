# Publication audit — v0.2.1

The author selected **rights-reserved portfolio inspection** for the original implementation and authorised sanitising the intended public history while retaining the original history locally. The Olist dataset and third-party components retain their separate licences. No private repository is being converted to public.

## Credential and data review

The complete tracked MerchantIQ history and candidate tree were checked with Gitleaks 8.30.1 and additional filename/content/metadata checks. No API key or actual local database password was found. Source CSVs, archives, database dumps, generated warehouse files, `.env`, virtual environments, dependency directories and frontend builds are excluded. `.env.example` contains a descriptive placeholder; CI creates a masked random ephemeral password.

The original history contained an institutional author address in four commits and absolute local paths in six historical text files (12 blob versions). Those were personal/local metadata rather than detected credentials. The owner authorised removing them from the intended public branch. A verified local Git bundle preserves the original refs and history before filtering; original local development refs are not pushed. Only the audited public branch is published through an ordinary initial push, with no force-push.

The sanitised candidate was checked across 10 commits, 105 trees and 477 blobs (379 current tracked files), including authors/committers/messages and historical content. No institutional address, machine-specific absolute path, actual local password or excluded data/credential file remained. Gitleaks found no credentials. The latest source tree is exactly unchanged by history filtering. Local backup, raw data, scanner reports and credentials remain under ignored storage. No original private ref is included in the push.

## Assets and licensing

Official Olist Kaggle metadata identifies dataset version 2 and CC BY-NC-SA 4.0. Original transactions are acquired from that source and are not redistributed in Git. Data-bearing screenshots and aggregates retain Olist attribution and applicable noncommercial/share-alike terms; [licensing](licensing.md) distinguishes these from reserved original code and dependency licences.

Seven selected Phase 2.1 images were losslessly encoded as WebP (1,628,399 → 549,284 bytes), with decoded RGBA equality. Six portfolio copies are byte-identical. The final editorial evidence adds 110 lossless WebP captures, reduced from approximately 31.8 MB of PNGs to 12.9 MB, plus four short silent UI recordings. These are requested verification artefacts rather than application build output. The original geometric mark is project artwork; Lucide and software dependencies retain their licences. No stock imagery, external fonts or copied reference-site CSS were added.

## Repository and deployment identity

Authenticated owner: `M1n9yu2002`. Enumeration and direct lookup confirmed the intended `MerchantIQ` repository was absent before creation; it is a new public portfolio repository. The intended URL is https://github.com/M1n9yu2002/MerchantIQ. The source licence is deliberately not an open-source licence.

The existing public portfolio repository is `M1n9yu2002/M1n9yu2002.github.io`, default/deployment branch `main`. Changes were developed on a separate feature branch and integrate through an ordinary fast-forward after fetching remote changes. The existing Pages workflow builds the static site and publishes `dist/`; it is not replaced.

MerchantIQ CI runs the real Olist ingestion, backend tests, TypeScript/build and browser workflows against ephemeral Compose services. It does not publish data artefacts or deploy an application backend. The release tag is created only after validating its commit. `v0.2.1` is a prerelease milestone, not version 1.0 or a stable production claim.

A public application demo remains separate and requires further owner approval. [Free deployment assessment](free-demo-assessment.md) describes the proposed resources and quotas; none has been provisioned. No localhost link is used as a public Live demo.


## Public demo follow-up

The owner authorised Vercel Hobby after Render Free refused creation without payment information. The existing Neon warehouse was reused without a new project, branch or data import. Only restricted, separate production/preview reader credentials were stored as deployment Secrets; the owner credential remains local. Original CSVs, ETL modules, local provider state, environment files and Git history are excluded from Vercel uploads. The uploaded file manifest was checked for excluded material; no raw source or credential file was present.

The public service was independently browser-tested before its URL was added to the GitHub website field. Its source/style baseline and five original analytical snapshots remain unchanged. The final intended-public-history scan covered 18 commits without a credential finding; the adapter's staged changes were separately scanned without a finding. Subsequent documentation commits receive a fresh history/tree scan before publication. No token was generated by the rejected project-token request and no additional authentication scope or paid entitlement was accepted.

The actual demo is https://merchantiq-two.vercel.app. The current published release is v0.2.1; v0.2.2 remains gated on completing and verifying the provider's GitHub connection and release deployment. This section supersedes the earlier proposal status, without changing the rights-reserved code notice or Olist CC BY-NC-SA 4.0 terms.
