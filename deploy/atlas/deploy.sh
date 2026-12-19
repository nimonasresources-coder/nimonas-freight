#!/usr/bin/env bash
# Rebuilds generated pages, bundles the site + Ask Atlas knowledge, and deploys the Worker.
set -euo pipefail
cd "$(dirname "$0")"
python3 tools/ads.py
python3 tools/ask_page.py
rm -rf dist
node build.cjs
npx wrangler@4 deploy
