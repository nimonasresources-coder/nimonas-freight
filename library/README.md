# NIMONAS WORLD LIBRARY

*A Universe of Knowledge. Open to Everyone.* A free, legally accessible digital library with a full Quran and Islamic knowledge centre, in English, বাংলা and العربية. Built for Cloudflare Pages + Functions + D1.

Live at **https://nimonaslibrary.com** (Cloudflare Pages project `nimonas-world-library`). `www.nimonaslibrary.com` redirects to it, and the old address `library.nimonas.com.bd` is kept as a redirect for existing links.

The full project document (architecture, sources, licensing, test results, deployment and costs) is in [docs/PROJECT.md](docs/PROJECT.md).

## Quick start

```bash
npm ci
npm run build                      # verifies the Quran data, then generates dist/
printf 'ADMIN_EMAILS=you@example.com\n' > .dev.vars
npm run db:migrate:local
npm run dev                        # http://localhost:8788
```

## Tests

```bash
printf 'ADMIN_EMAILS=admin@example.test\n' > .dev.vars
npm run db:migrate:local
npm run dev:test &                 # reader points at the local fixture
npm test                           # API + content (49 checks)
npm run test:ui                    # browser, desktop + mobile (36 checks)
```

## Layout

| Path | What |
|---|---|
| `scripts/build.mjs` | Static site generator |
| `scripts/verify-quran.mjs` | Quran integrity gate (checksums, counts, cross-check) |
| `scripts/check-links.mjs` | External link monitor |
| `scripts/lib/` | Catalogue normaliser (Gutenberg + Bangla Wikisource), Islamic directories |
| `scripts/import/` | Re-runnable importers: `gutenberg.py` (official PG catalogue + download counts), `bn-wikisource.py` (official Bangla Wikisource dump). See `data/PROVENANCE.md`. |
| `src/` | CSS, browser modules, images |
| `functions/api/[[path]].js` | API |
| `functions/ebook/[id].js` | On-demand pages for the full English Gutenberg catalogue (`/ebook/<id>/`) |
| `migrations/` | D1 schema |
| `data/` | Source data with provenance (`data/PROVENANCE.md`) |
| `tests/` | API and browser tests |
