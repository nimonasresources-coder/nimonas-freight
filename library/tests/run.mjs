import { readFileSync } from 'node:fs';
// End-to-end API and content tests against a running `wrangler pages dev` server.
// Start the server with the reader pointed at the local fixture:
//   npx wrangler pages dev dist --port 8788 --binding GUTENBERG_ORIGIN=http://127.0.0.1:8790
// then: node tests/run.mjs   (this script serves tests/fixtures on port 8790 itself)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url));
const fixtureServer = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\.\./g, '');
  try { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(await readFile(FIXTURES + p)); }
  catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => fixtureServer.listen(8790, '127.0.0.1', r).on('error', () => r()));
const BASE = process.env.BASE || 'http://127.0.0.1:8788';
const ORIGIN = new URL(BASE).origin;
let pass = 0, fail = 0;
const results = [];
const ok = (name, cond, extra = '') => { (cond ? pass++ : fail++); results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${!cond && extra ? '  → ' + extra : ''}`); };
class Client {
  constructor() { this.cookie = ''; }
  async req(method, path, body, headers = {}) {
    const r = await fetch(BASE + path, { method, headers: { origin: ORIGIN, 'content-type': 'application/json', ...(this.cookie ? { cookie: this.cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual' });
    const sc = r.headers.get('set-cookie');
    if (sc) this.cookie = sc.split(';')[0].endsWith('=') ? '' : sc.split(';')[0];
    let j = null; const text = await r.text(); try { j = JSON.parse(text); } catch { j = text; }
    return { status: r.status, body: j, headers: r.headers };
  }
  get(p) { return this.req('GET', p); }
  post(p, b, h) { return this.req('POST', p, b, h); }
  put(p, b) { return this.req('PUT', p, b); }
}
const stamp = Date.now();
const admin = new Client(), reader = new Client(), editor = new Client(), anon = new Client();
const PW = 'correct horse battery staple';

// --- auth ---
let r = await admin.post('/api/auth/register', { email: 'admin@example.test', password: PW });
if (r.status === 409) r = await admin.post('/api/auth/login', { email: 'admin@example.test', password: PW });
ok('admin can register/login (ADMIN_EMAILS bootstrap)', r.status === 200 || r.status === 201, JSON.stringify(r.body));
r = await admin.get('/api/auth/me');
ok('bootstrap email receives admin role', r.body.user?.role === 'admin', JSON.stringify(r.body));
r = await reader.post('/api/auth/register', { email: `reader${stamp}@example.test`, password: PW, display_name: 'Reader' });
ok('reader registers', r.status === 201, JSON.stringify(r.body));
const setCookie = r.headers.get('set-cookie') || '';
ok('cookie flags', /__Host-nwl_s=/.test(setCookie) && /HttpOnly/.test(setCookie) && /Secure/.test(setCookie) && /SameSite=Lax/.test(setCookie), setCookie);
r = await reader.get('/api/auth/me');
ok('reader role is reader', r.body.user?.role === 'reader');
r = await anon.post('/api/auth/register', { email: 'bad', password: PW });
ok('invalid email rejected', r.status === 400);
r = await anon.post('/api/auth/register', { email: `x${stamp}@example.test`, password: 'short' });
ok('short password rejected', r.status === 400);
r = await anon.post('/api/auth/register', { email: `reader${stamp}@example.test`, password: PW });
ok('duplicate email rejected', r.status === 409);
r = await anon.post('/api/auth/login', { email: `reader${stamp}@example.test`, password: 'wrong password here' });
ok('wrong password rejected', r.status === 401);
let limited = false;
for (let i = 0; i < 10; i++) { const x = await anon.post('/api/auth/login', { email: `ratelimit${stamp}@example.test`, password: 'nope nope nope' }); if (x.status === 429) { limited = true; break; } }
ok('login attempts are rate limited', limited);
r = await reader.req('POST', '/api/me/items', { items: [] }, { origin: 'https://evil.example' });
ok('cross-origin POST refused (CSRF)', r.status === 403);

// --- personal library sync ---
r = await anon.get('/api/me/items');
ok('personal library requires sign-in', r.status === 401);
r = await reader.put('/api/me/items', { items: [{ kind: 'bookmark', key: 'ayah:2:255', value: { type: 'ayah', title: 'Al-Baqarah 2:255', href: '/quran/2/#a255' }, at: Date.now() }, { kind: 'progress', key: 'quran', value: { s: 18, a: 10 }, at: Date.now() }, { kind: 'evil', key: 'x', value: 1 }] });
ok('bookmarks and progress saved', r.status === 200 && r.body.saved === 2, JSON.stringify(r.body));
r = await reader.get('/api/me/items');
ok('bookmarks and progress read back', r.body.items?.some((i) => i.key === 'ayah:2:255') && r.body.items?.some((i) => i.kind === 'progress' && i.value.s === 18));
await reader.put('/api/me/items', { items: [{ kind: 'progress', key: 'quran', value: { s: 1, a: 1 }, at: 1 }] });
r = await reader.get('/api/me/items');
ok('older writes do not overwrite newer progress', r.body.items.find((i) => i.kind === 'progress').value.s === 18);

// --- staff roles ---
r = await editor.post('/api/auth/register', { email: `editor${stamp}@example.test`, password: PW });
const editorId = r.body.user.id;
r = await editor.get('/api/admin/stats');
ok('reader account cannot open admin', r.status === 403);
r = await admin.put('/api/admin/users/' + editorId, { role: 'editor' });
ok('admin grants editor role', r.status === 200);
r = await reader.put('/api/admin/users/' + editorId, { role: 'admin' });
ok('non-admin cannot change roles', r.status === 403);

// --- resources & rights rules ---
const ISBN = `978-0-${String(stamp).slice(-6)}-1`;
const base = { title: `Test Open Textbook ${stamp}`, type: 'book', authors: 'Example Author', language: 'en', category: 'education-learning', isbn: ISBN };
r = await editor.post('/api/admin/resources', { ...base, rights: { status: 'unknown' }, formats: [{ kind: 'download', format: 'PDF', url: 'https://example.org/book.pdf' }] });
ok('download blocked when rights unknown', r.status === 400, JSON.stringify(r.body));
r = await editor.post('/api/admin/resources', { ...base, rights: { status: 'external_only', source_url: 'https://example.org/' }, formats: [{ kind: 'download', format: 'PDF', url: 'https://example.org/book.pdf' }] });
ok('download blocked for external-only rights', r.status === 400);
r = await editor.post('/api/admin/resources', { ...base, formats: [{ kind: 'read', url: 'javascript:alert(1)' }] });
ok('non-https URLs rejected', r.status === 400);
r = await editor.post('/api/admin/resources', { ...base, status: 'draft', rights: { status: 'cc', cc_license: 'CC BY 4.0', source_url: 'https://example.org/', license_url: 'https://creativecommons.org/licenses/by/4.0/' }, formats: [{ kind: 'download', format: 'PDF', url: 'https://example.org/book.pdf' }, { kind: 'read', format: 'HTML', url: 'https://example.org/book/' }] });
ok('editor creates draft with CC rights and two formats', r.status === 200, JSON.stringify(r.body));
const rid = r.body.id;
r = await editor.put('/api/admin/resources/' + rid, { ...base, status: 'published', rights: { status: 'cc', verify: true } });
ok('editor cannot publish or verify rights', r.status === 403);
r = await admin.put('/api/admin/resources/' + rid, { ...base, status: 'published', rights: { status: 'unknown' } });
ok('unknown rights cannot be published', r.status === 400);
r = await admin.put('/api/admin/resources/' + rid, { ...base, status: 'published', rights: { status: 'cc', cc_license: 'CC BY 4.0', source_url: 'https://example.org/', license_url: 'https://creativecommons.org/licenses/by/4.0/' }, formats: [{ kind: 'download', format: 'PDF', url: 'https://example.org/book.pdf' }] });
ok('publishing requires rights verification', r.status === 400, JSON.stringify(r.body));
r = await admin.put('/api/admin/resources/' + rid, { ...base, status: 'published', rights: { status: 'cc', cc_license: 'CC BY 4.0', source_url: 'https://example.org/', license_url: 'https://creativecommons.org/licenses/by/4.0/', verify: true }, formats: [{ kind: 'download', format: 'PDF', url: 'https://example.org/book.pdf' }, { kind: 'read', format: 'HTML', url: 'https://example.org/book/' }] });
ok('admin verifies rights and publishes', r.status === 200, JSON.stringify(r.body));
r = await anon.get('/api/resources/' + rid);
ok('published resource visible publicly with both formats', r.status === 200 && r.body.item.formats.length === 2 && !('created_by' in r.body.item), JSON.stringify(r.body).slice(0, 200));
r = await anon.get('/api/resources');
ok('published resource listed for search', r.body.items.some((i) => i.id === rid));
r = await editor.post('/api/admin/resources', { ...base, isbn: '', title: 'Draft only', rights: { status: 'public_domain' } });
const draftId = r.body.id;
r = await anon.get('/api/resources/' + draftId);
ok('drafts are not public', r.status === 404);
r = await editor.post('/api/admin/resources', { ...base, title: 'Duplicate', rights: { status: 'public_domain' } });
ok('duplicate ISBN detected', r.status === 409);
r = await admin.get('/api/admin/audit');
ok('audit log records create/verify/publish', r.body.items.some((a) => a.target === rid && /verified/.test(a.detail || '')));

// --- reports, events, stats ---
r = await anon.post('/api/reports', { type: 'copyright', url: BASE + '/book/84-frankenstein/', details: 'Test report from automated suite' });
ok('copyright report accepted', r.status === 201);
r = await anon.post('/api/reports', { type: 'nonsense', details: 'x' });
ok('invalid report rejected', r.status === 400);
r = await anon.post('/api/reports', { type: 'advertise', url: 'ad-space:book', details: 'Bookshop banner, test from automated suite', email: 'ads@example.test' });
ok('advertising enquiry without halal confirmation rejected', r.status === 400 && /halal/.test(r.body.error || ''));
r = await anon.post('/api/reports', { type: 'advertise', url: 'ad-space:book', details: 'Bookshop banner, halal test from automated suite', email: 'ads@example.test', halal: 'yes' });
ok('advertising enquiry with halal confirmation accepted', r.status === 201);
r = await anon.get('/api/read/gutenberg/7440');
ok('reader refuses a book left out under the content policy', r.status === 404);
r = await anon.get('/data/blocked-pg.json');
ok('content policy list is published with the site', r.status === 200 && Array.isArray(r.body) && r.body.includes(2800));
await anon.post('/api/events', { event: 'download', resource: 'pg-84' });
await anon.post('/api/events', { event: 'search', query: 'zzzz no such topic', results: 0 });
r = await admin.get('/api/admin/stats');
ok('stats show downloads, failed searches and static catalogue', r.status === 200 && r.body.events.download >= 1 && r.body.failed_searches.some((f) => f.query === 'zzzz no such topic') && r.body.static_records === JSON.parse(readFileSync(new URL('../dist/data/build-report.json', import.meta.url), 'utf8')).catalogue_records, JSON.stringify(r.body).slice(0, 300));
r = await admin.get('/api/admin/reports');
ok('reports visible to staff', r.body.items.some((x) => x.details.includes('automated suite')));

// --- reader proxy & sanitising ---
r = await anon.get('/api/read/gutenberg/84');
const html = r.body.html || '';
ok('reader loads a Project Gutenberg book', r.status === 200 && /Genevese/.test(html), JSON.stringify(r.body).slice(0, 200));
ok('reader strips scripts, iframes, forms, event handlers, inline styles, javascript: links', !/<script|<iframe|<form|<input|onclick|onerror|style=|javascript:/i.test(html), html.slice(0, 400));
ok('reader resolves relative image URLs', /src="http:\/\/127\.0\.0\.1:8790\/cache\/epub\/84\/images\/cover\.jpg"/.test(html));
ok('reader keeps in-book anchors', /href="#letter1"/.test(html));
r = await anon.get('/api/read/gutenberg/../../etc');
ok('reader rejects invalid ids', r.status === 400 || r.status === 404);

// --- static content ---
const page = async (p) => (await fetch(BASE + p)).text();
let h = await page('/quran/2/');
ok('Al-Baqarah has 286 ayahs', (h.match(/class="ayah"/g) || []).length === 286);
ok('Al-Baqarah 2:1 is الٓمٓ without an embedded basmala; basmala shown as header', /id="a1"[\s\S]*?<p class="ar"[^>]*>الٓمٓ /.test(h) && /class="basmala"/.test(h));
h = await page('/quran/9/');
ok('At-Tawbah has no basmala header', !/<p class="basmala"/.test(h));
h = await page('/bn/quran/1/');
ok('Bengali page carries Bengali translation, lang=bn and hreflang alternates', /lang="bn"/.test(h) && /আল্লাহ/.test(h) && /hreflang="ar"/.test(h) && /hreflang="x-default"/.test(h));
h = await page('/ar/');
ok('Arabic home is RTL', /<html lang="ar" dir="rtl">/.test(h));
h = await page('/book/84-frankenstein-or-the-modern-prometheus/');
ok('book page has schema.org Book, canonical, READ ONLINE and EPUB, no PDF', /"@type":"Book"/.test(h) && /rel="canonical"/.test(h) && /READ ONLINE/.test(h) && /DOWNLOAD EPUB/.test(h) && !/DOWNLOAD PDF/.test(h));
h = await page('/sitemap.xml');
ok('sitemap index served', /sitemapindex/.test(h));
h = await page('/robots.txt');
ok('robots.txt blocks internal search and admin', /Disallow: \/search\//.test(h) && /Disallow: \/admin\//.test(h));
const sr = await fetch(BASE + '/search/?q=x');
ok('search results page is noindex', /noindex/.test(await sr.text()));

console.log(results.join('\n'));
console.log(`\n${pass} passed, ${fail} failed`);
fixtureServer.close();
process.exit(fail ? 1 : 0);
