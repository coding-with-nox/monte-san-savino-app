#!/usr/bin/env bash
# Loads populate_demo.sql into the LOCAL demo database (docker-compose.demo.yml only).
# Waits for the schema created by drizzle-kit push and the backend; does nothing when events already exist.
set -euo pipefail
export PGPASSWORD="$POSTGRES_PASSWORD"
PSQL=(psql -h "$PGHOST" -U "$POSTGRES_USER" -d "$PG_DB" -v ON_ERROR_STOP=1 -q)
until "${PSQL[@]}" -tAc "SELECT to_regclass('public.events') IS NOT NULL AND to_regclass('public.honors') IS NOT NULL AND to_regclass('public.judge_completions') IS NOT NULL" 2>/dev/null | grep -q t; do
  sleep 1
done
if [ "$("${PSQL[@]}" -tAc 'SELECT count(*) FROM events')" != "0" ]; then
  echo "[demo] events already present: populate_demo.sql not loaded (docker compose -f docker-compose.demo.yml down -v to start again)."
  exit 0
fi
"${PSQL[@]}" -1 -f /demo/populate_demo.sql
echo "[demo] populate_demo.sql loaded. Open http://localhost:5174 - admin@contest.it / Admin123! (all accounts: docs/demo-data.md)."
