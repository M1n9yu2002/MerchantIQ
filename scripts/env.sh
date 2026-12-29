# Source from the project root. Credentials are read locally and never printed.
set -a
. ./.env
set +a
export DATABASE_URL="postgresql://merchant:${POSTGRES_PASSWORD}@127.0.0.1:55432/merchant"
