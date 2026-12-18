# nimonas-net-edge

A small Cloudflare Worker in front of **nimonas.net**. It doesn't change the site or Desk. It fixes:

1. `www.nimonas.net` now goes to `nimonas.net`.
2. `/DESK/`, `/Desk`, `/FCL-LCL` and other capitalised addresses of real pages go to the real page.
3. Addresses that don't exist answer **404** (with a short "Page not found" note above the home page) instead of a copy of the home page. Google no longer sees duplicate pages.
4. Security headers: HTTPS-only (HSTS), no framing by other sites (protects the Desk sign-in), `nosniff`, and a locked-down Permissions-Policy.

Test against the live site: `NODE_USE_ENV_PROXY=1 node test.mjs` (or plain `node test.mjs` without a proxy).
**Live since 18 Dec 2026.** Deploy: `CLOUDFLARE_API_TOKEN=<token> npx wrangler@4 deploy` in this folder. The token needs Workers Scripts Edit on the account and Workers Routes Edit on the nimonas.net zone.
Undo: delete the Worker `nimonas-net-edge` in the Cloudflare dashboard. The routes are fail-open, so if the Worker errors or hits a limit, visitors still reach the site.
