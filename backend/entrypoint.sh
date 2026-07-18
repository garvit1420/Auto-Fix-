#!/bin/sh
set -e

python - <<'PY'
import os
import sys
import time

import psycopg

url = os.environ.get("DATABASE_URL", "postgres://autofix:autofix@db:5432/autofix")

for attempt in range(30):
    try:
        with psycopg.connect(url, connect_timeout=2):
            print("Database is ready.")
            break
    except Exception as exc:
        print(f"Waiting for database... ({attempt + 1}/30) {exc}")
        time.sleep(2)
else:
    print("Database never became ready.", file=sys.stderr)
    sys.exit(1)
PY

exec "$@"
