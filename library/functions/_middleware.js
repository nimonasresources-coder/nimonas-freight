// Adds the free Book AI (stylesheet + script, served from /ai/) to HTML pages.
// Only runs on the routes listed in _routes.json (book pages, home, search), not on static files.
import { AI_VERSION } from '../src/ai/assets.gen.mjs';

export async function onRequest({ request, next }) {
  const res = await next();
  if (request.method !== 'GET' || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const v = AI_VERSION;
  return new HTMLRewriter()
    .on('head', { element(e) { e.append(`<link rel="stylesheet" href="/ai/book-ai.css?v=${v}">`, { html: true }); } })
    .on('body', { element(e) { e.append(`<script type="module" src="/ai/book-ai.js?v=${v}"></script>`, { html: true }); } })
    .transform(res);
}
