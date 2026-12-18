#!/usr/bin/env bash
# Export the production D1 database to a dated SQL file (run before any schema change).
# D1 also keeps 30 days of point-in-time history ("Time Travel"):
#   npx wrangler d1 time-travel info nimonas-world-library
#   npx wrangler d1 time-travel restore nimonas-world-library --timestamp=<unix-ts>
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
out="backups/nimonas-world-library-$(date -u +%Y%m%dT%H%M%SZ).sql"
npx wrangler d1 export nimonas-world-library --remote --output "$out"
echo "Backup written to $out (keep it outside the repository; it contains user emails and password hashes)."
