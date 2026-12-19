# NIMONAS Atlas — atlas.nimonas.net

A free knowledge hub on international trade: guides, playbooks, market sheets, economics and calculators.
Static site in `site/`. All of it is bundled into one Cloudflare Worker (`nimonas-atlas`) by `build.cjs`.

- **Live since 19 Dec 2026** at https://atlas.nimonas.net (Worker custom domain; Cloudflare made the DNS record and certificate).
- **Change a page:** edit the file in `site/`, then run `CLOUDFLARE_API_TOKEN=<token> bash deploy.sh` in this folder.
- **Remove:** delete the Worker `nimonas-atlas` in the Cloudflare dashboard (its custom domain goes with it).
- Behaviour: `/guides` → `/guides/`, `/x/index.html` → `/x/`, capital letters → lower case, unknown pages → `404.html` with status 404,
  other hostnames → atlas.nimonas.net. Security headers: HSTS, nosniff, no framing, locked Permissions-Policy.
- Why not Pages: the API token has no Pages permission, and the asset-upload step is blocked by the build proxy, so the files ride inside the script (≈190 KB gzipped; limit 3 MB).

## Ask Atlas AI (/ask/)

- Chat at `/ask/` plus a floating "Ask Atlas" button on every page; Ctrl-K search offers "Ask Atlas AI".
- `POST /api/ask` (SSE stream: `meta`, `delta`, `done`, `error`) and `GET /api/search?q=` live in `src/worker.js`.
- Retrieval: BM25 over page sections built by `build.cjs` into `dist/corpus.js`; playbook action plans are always pulled in when a playbook matches.
- Model: Cloudflare Workers AI (binding `AI`, free daily allowance) — Llama 3.3 70B, Llama 4 Scout as backup, Llama 3.1 8B to rewrite Bangla/Banglish/follow-up questions.
- Optional: set the Worker secret `ANTHROPIC_API_KEY` (Cloudflare dashboard → Workers → nimonas-atlas → Settings → Variables) and the Worker uses Claude instead (paid).
- Nothing is stored; rate limit 25 questions / 10 min per IP.
- Deploy: `bash deploy.sh` (runs tools/ads.py, tools/ask_page.py, build.cjs, wrangler deploy). Bump `V` in tools/ask_page.py to bust asset caches.

### Added Dec 2026
- Check a document (`/ask/?mode=doc`): paste an LC, PI, contract, offer or email (up to 9,000 chars); `mode: "review"` in /api/ask returns verdict, red flags, missing items, fixes, next steps.
- Voice input (browser speech recognition, English or বাংলা) and Listen (read answer aloud).
- Every tool has "Ask Atlas AI to explain my result" (sends inputs + result to /ask/?q=).
- Installable app + offline reading: `site/sw.js` (served no-cache), PNG icons in assets/, manifest shortcuts.
- Reading progress bar on articles.
