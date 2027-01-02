# MerchantIQ

Work from the verified local checkout of this repository. Run `~/.local/bin/codex-local check "$PWD"` before writing. Keep projects, datasets, caches, virtual environments and build output outside synced directories. Do not publish, push, or send material externally without explicit approval. Never commit data/raw, the dataset archive, .env or credentials. Do not replace real transactions with generated examples.

Data contracts live in `docs/kpis.md` and `docs/data-dictionary.md`. Preserve order, item and merchant-order grains. Aggregate payments and reviews before joins. Keep monetary reconciliation exact and missing outcomes explicit. Keep KPI and risk logic in the backend; the UI renders typed API results. Document any metric-contract change.

Use the existing local PostgreSQL container on port 55432. Source `scripts/env.sh` without printing secrets. Run `.venv/bin/python -m pytest -q` against real Olist data after analytical changes. The rollback test intentionally records a failed load attempt. Run ingestion afterward to leave the most recent attempt successful. For UI changes run `npm run build` and `npx playwright test` in frontend with the local app running.

Docker Desktop on this machine uses `--context desktop-linux`. When rebuilding images, use `compose up -d --force-recreate api web` and verify the running container uses the rebuilt image; the installed older Compose may retain the previous container. Preserve the PostgreSQL named volume and original CSVs. Do not use `down -v` during normal work.

## Design guidance for Codex

At the start of every development task, before planning or editing, read the full repository-root `DESIGN.md`. Resolve it from the repository root even when starting in `frontend/` or another subdirectory. Read it again if it changes.

For UI work, reuse the existing components and CSS variables in `frontend/src/tokens.css`. Keep the documented KPI contracts authoritative for analytical behaviour. Check the applicable design checklist items, including English and Traditional Chinese, light and dark themes, responsive layouts and keyboard interaction. Report any checks you could not perform.
