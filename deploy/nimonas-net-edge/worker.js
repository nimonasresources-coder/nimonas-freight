// nimonas-net-edge: a thin layer in front of nimonas.net. The site and Desk themselves are not changed.
//  1. www.nimonas.net -> nimonas.net (one address for Google and visitors)
//  2. /DESK, /Desk/, /DESK/ ... -> /desk/ (any capitalisation of a real page goes to the real page)
//  3. Unknown addresses answer "404 Not found" instead of a copy of the home page (no duplicate pages in Google)
//  4. Security headers: HTTPS only (HSTS), the site cannot be framed by other sites (protects the Desk sign-in), nosniff
// If this Worker fails or hits its daily limit, Cloudflare sends visitors straight to the site (routes are fail-open).
const HOME_CANONICAL = '<link rel="canonical" href="https://nimonas.net/">';

function secure(res, extra) {
  const h = new Headers(res.headers);
  h.set('strict-transport-security', 'max-age=31536000');
  h.set('x-content-type-options', 'nosniff');
  const ct = h.get('content-type') || '';
  if (ct.includes('text/html')) {
    h.set('x-frame-options', 'SAMEORIGIN');
    if (!h.has('content-security-policy')) h.set('content-security-policy', "frame-ancestors 'self'");
    h.set('permissions-policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  }
  if (extra) for (const [k, v] of Object.entries(extra)) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

// Is this the home page served as a fallback for an address that does not exist?
async function isHomeFallback(res) {
  if (res.status !== 200 || !(res.headers.get('content-type') || '').includes('text/html')) return false;
  const text = await res.clone().text();
  return text.includes(HOME_CANONICAL);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.nimonas.net') { url.hostname = 'nimonas.net'; return Response.redirect(url.toString(), 301); }
    const origin = env && env.ORIGIN ? new Request(env.ORIGIN + url.pathname + url.search, request) : request; // ORIGIN only for local tests
    const res = await fetch(origin);
    const p = url.pathname;
    if (p === '/' || p.startsWith('/cdn-cgi/') || (request.method !== 'GET' && request.method !== 'HEAD')) return secure(res);
    if (!(await isHomeFallback(res))) return secure(res);
    // Same address in lower case exists? Send people there.
    const lower = p.toLowerCase();
    if (lower !== p) {
      const lu = new URL(origin.url); lu.pathname = lower;
      const lres = await fetch(lu.toString(), { method: 'GET', headers: request.headers, redirect: 'manual' });
      if (lres.status >= 300 && lres.status < 400 && lres.headers.get('location')) {
        const loc = new URL(lres.headers.get('location'), url); loc.host = url.host; loc.protocol = url.protocol;
        return Response.redirect(loc.toString(), 301);
      }
      if (!(await isHomeFallback(lres))) { url.pathname = lower; return Response.redirect(url.toString(), 301); }
    }
    // Not a real page: keep showing the home page so visitors are not stranded, but say 404 and add a short notice.
    const withNote = new HTMLRewriter().on('body', {
      element(el) {
        el.prepend('<div role="status" style="background:#d9b765;color:#0a1834;font:600 15px/1.4 system-ui,sans-serif;text-align:center;padding:10px 14px">Page not found. Here is the NIMONAS home page instead. · পাতাটি পাওয়া যায়নি।</div>', { html: true });
      },
    }).transform(res);
    return secure(new Response(withNote.body, { status: 404, headers: res.headers }), { 'x-robots-tag': 'noindex', 'cache-control': 'no-store' });
  },
};
