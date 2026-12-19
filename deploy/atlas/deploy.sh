#!/usr/bin/env bash
# Builds dist/worker.js from ./site and deploys the Worker.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
node build.cjs
npx wrangler@4 deploy
