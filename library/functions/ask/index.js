// /ask/: ask the free Book AI about any book. Uses the same page shell as /ebook/ pages.
const BODY = `<div class="wrap ask-wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">Ask AI</span></li></ol></nav><h1 class="sr">Ask AI about any book</h1><div data-book-ai-page></div><p class="muted small">Answers come from a free AI model (Cloudflare Workers AI), grounded in Wikipedia and this library's catalogue. Questions are not stored with your name. <a href="/search/">Search the library</a> · <a href="/app/#/ask">Open in the app</a></p></div>`;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (!url.pathname.endsWith('/')) return Response.redirect(`${url.origin}/ask/${url.search}`, 301);
  const shell = await (await env.ASSETS.fetch(new Request(url.origin + '/data/eb/template.html'))).text();
  const html = shell
    .replaceAll('/ebook/__ID__/', '/ask/')
    .replace(/__TITLE__/g, 'Ask AI about any book: free | NIMONAS LIBRARY')
    .replace(/__DESC__/g, 'Ask a free AI librarian about any book: what it is about, its themes and characters, who will enjoy it, and what to read next. In English or Bangla.')
    .replace('__BODY__', () => BODY);
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
