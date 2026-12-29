#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
$HOME/.local/bin/codex-local check "$PWD"
. scripts/env.sh
exec .venv/bin/uvicorn backend.app:app --host 127.0.0.1 --port 8000
