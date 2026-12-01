#!/usr/bin/env bash
# Regenerates populate_demo.sql from a database freshly seeded by the backend (SEED_DEMO=true).
# Usage: PGHOST=... PGUSER=... PGPASSWORD=... bash generate.sh <database> > populate_demo.sql
# Data only (the backend creates the schema), one INSERT per row with column names, ON CONFLICT DO NOTHING
# so rows the backend already creates (catalogues, levels, roles) are kept.
set -euo pipefail
DB="${1:?database name required}"
DUMP_DATE="$(date -u +%F)"
cat <<HDR
-- Demo data for LOCAL use only (docker-compose.demo.yml). Never load it on a real database.
-- Generated on ${DUMP_DATE} from the backend demo seed (backend/src/bootstrap/demoScenario.ts).
-- Accounts and passwords: docs/demo-data.md. Dates are moved to today at the end of the file.
HDR
pg_dump -d "$DB" --data-only --column-inserts --on-conflict-do-nothing --no-owner --no-privileges \
  | grep -vE '^(SET transaction_timeout|[\\](un)?restrict )'
cat <<FTR

-- Move every date by the days passed since ${DUMP_DATE}, so the scenario stays "today"
-- (first event under way with enrollment closed yesterday, second event open).
SET search_path = public;
DO \$\$
DECLARE
  d int := current_date - DATE '${DUMP_DATE}';
  y int := extract(year FROM current_date)::int - extract(year FROM DATE '${DUMP_DATE}')::int;
  r record;
BEGIN
  IF d = 0 THEN RETURN; END IF;
  -- The year in an event name follows its start date (right-hand sides read the old values).
  UPDATE events SET name = replace(name, extract(year FROM start_date::date)::text,
                                         extract(year FROM start_date::date + d)::text),
                    start_date = (start_date::date + d)::text, end_date = (end_date::date + d)::text;
  UPDATE event_campaigns SET enrollment_open_date = (enrollment_open_date::date + d)::text,
                             enrollment_close_date = (enrollment_close_date::date + d)::text;
  UPDATE previous_results SET year = year + y;
  FOR r IN SELECT table_name, column_name FROM information_schema.columns
           WHERE table_schema = 'public' AND data_type LIKE 'timestamp%' LOOP
    EXECUTE format('UPDATE %I SET %I = %I + make_interval(days => %s) WHERE %I IS NOT NULL',
                   r.table_name, r.column_name, r.column_name, d, r.column_name);
  END LOOP;
END
\$\$;
FTR
