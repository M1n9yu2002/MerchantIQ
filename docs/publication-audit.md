# Publication audit — v0.2.1 candidate

Publication is held pending the author's licence and historical-metadata decisions. No repository, remote push, public release, tag or portfolio deployment has been created by this phase yet.

## Scope and findings

The original four reachable MerchantIQ commits were inventoried across all local refs: 264 unique blobs, 56 trees and four commits. Gitleaks 8.30.1 scanned the complete reachable commit history and found no credentials. A separate scan of tracked working-tree text also found no credentials; the staged candidate was also scanned without credential findings, and the committed candidate is rescanned before any publication. Exact local database-password matching found no password in historical blobs.

No environment file, source CSV, dataset archive, database dump, generated warehouse, virtual environment, dependency directory or frontend build is tracked in the original history. The local ignored `.env` contains a password and remains local. `.env.example` contains a descriptive placeholder only. Ignore rules cover environment variants, private-key formats, data formats and database exports.

Two privacy findings require explicit approval before publication:

1. All four original commits contain the author's institutional email in Git metadata. New commits use the verified GitHub noreply address.
2. Six historical text files contain machine-specific absolute paths (12 historical blob versions). The current files are made portable, but earlier commits retain the original paths.

These are historical personal/local metadata, rather than leaked API or database credentials. They have not been rewritten, removed from refs or pushed. Preserving the history would expose them. A sanitised public history requires the owner's approval before any rewrite; the original local history must remain recoverable. No force-push is authorised or planned.

## Repository and portfolio identity

The authenticated account is `M1n9yu2002`. The connected GitHub repository list and direct repository lookup were checked: `M1n9yu2002/MerchantIQ` does not exist. MerchantIQ has no configured Git remote. The intended new public repository URL is reserved in local documentation/content only; it is not represented as an existing repository. Proposed description: “An end-to-end merchant intelligence and marketplace analytics platform built with Python, SQL, PostgreSQL, FastAPI and React.”

The existing website repository is `M1n9yu2002/M1n9yu2002.github.io`, already public, with default/deployment branch `main`. Its Pages build type is `workflow`. The existing deploy workflow builds the static site using Node/npm and deploys `dist/` through GitHub Pages. Local changes are isolated on `feat/merchantiq-portfolio`; unrelated remote changes are not overwritten. Publication of the new portfolio links is held until the MerchantIQ repository exists and the publication gates are resolved.

## Data, screenshots and third-party assets

Official Kaggle metadata confirms Olist dataset version 2 and CC BY-NC-SA 4.0. The code has no selected licence. [Licensing](licensing.md) distinguishes original code, Olist data-bearing screenshots and third-party software; MIT is proposed but not applied.

The source files remain under ignored `data/raw/`. Product imagery comes from documented Phase 2.1 production screenshots. Seven selected images are encoded losslessly as WebP: 1,628,399 original bytes become 549,284 bytes (about 66% smaller), with identical decoded RGBA pixels. Their manifest records source paths, dimensions and SHA-256. Six copies used by the portfolio are checked against these same files.

Earlier screenshot/recording directories are intentionally retained as the user's requested verification history. They are not all embedded in the README. Temporary screenshots, logs, local tools, caches and QA output remain under ignored `data/`. No stock imagery, copied portfolio CSS, external font files or unapproved vendor artwork is added. The geometric mark is original; Lucide and other dependencies retain their own licences.

## Publication sequence after approval

1. Apply the selected code licence and the approved treatment of historical email/paths.
2. Rescan the complete intended public history and candidate tree, then validate the final release commit.
3. Recheck for an existing MerchantIQ repository. Create the intended public repository only if still absent; never change another repository's visibility implicitly.
4. Push the approved history through ordinary Git operations, create the `v0.2.1` tag on the validated commit and publish a prerelease with the prepared notes.
5. Re-fetch portfolio `origin/main`, integrate without overwriting remote changes, and publish through the existing Pages workflow.
6. Check the anonymous public repository, release, both project cards and both detail pages. No MerchantIQ backend deployment or paid infrastructure is included.
