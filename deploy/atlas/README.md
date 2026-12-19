# NIMONAS Atlas — atlas.nimonas.net

A free knowledge hub on international trade: guides, playbooks, market sheets, economics and calculators.
Static site in `site/`. All of it is bundled into one Cloudflare Worker (`nimonas-atlas`) by `build.cjs`.

- **Live since 19 Dec 2026** at https://atlas.nimonas.net (Worker custom domain; Cloudflare made the DNS record and certificate).
- **Change a page:** edit the file in `site/`, then run `CLOUDFLARE_API_TOKEN=<token> bash deploy.sh` in this folder.
- **Remove:** delete the Worker `nimonas-atlas` in the Cloudflare dashboard (its custom domain goes with it).
- Behaviour: `/guides` → `/guides/`, `/x/index.html` → `/x/`, capital letters → lower case, unknown pages → `404.html` with status 404,
  other hostnames → atlas.nimonas.net. Security headers: HSTS, nosniff, no framing, locked Permissions-Policy.
- Why not Pages: the API token has no Pages permission, and the asset-upload step is blocked by the build proxy, so the files ride inside the script (≈190 KB gzipped; limit 3 MB).
