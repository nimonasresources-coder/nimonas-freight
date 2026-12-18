// NIMONAS LIBRARY API (Cloudflare Pages Functions + D1).
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const err = (status, error) => json({ error }, status);
const now = () => Date.now();
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const b64url = (buf) => b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha256 = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const uuid = () => crypto.randomUUID();
const PBKDF2_ITER = 100000; // Workers' WebCrypto maximum
const SESSION_DAYS = 30;
const COOKIE = '__Host-nwl_s';
const ROLES = ['reader', 'editor', 'reviewer', 'admin'];
const STATUSES = ['draft', 'review', 'rights', 'approved', 'published', 'unavailable', 'removed'];
const RIGHTS = ['public_domain', 'open_access', 'cc', 'publisher_permission', 'external_only', 'unknown'];
const DOWNLOADABLE_RIGHTS = ['public_domain', 'open_access', 'cc', 'publisher_permission'];
const TYPES = ['book', 'audiobook', 'video', 'article', 'research_paper', 'journal', 'presentation', 'document', 'encyclopedia', 'dictionary'];
const FORMAT_KINDS = ['read', 'download', 'audio', 'video', 'external'];

async function hashPassword(password, saltB64, iter = PBKDF2_ITER) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256);
  return { hash: b64(bits), salt: b64(salt), iter };
}
const timingSafeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
const cookieOf = (req) => (req.headers.get('cookie') || '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === COOKIE)?.[1];
const sessionCookie = (token, maxAge) => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

async function getUser(env, req) {
  const token = cookieOf(req);
  if (!token) return null;
  const row = await env.DB.prepare('SELECT u.id, u.email, u.display_name, u.role, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').bind(await sha256(token)).first();
  if (!row || row.expires_at < now()) return null;
  return { id: row.id, email: row.email, display_name: row.display_name, role: row.role };
}
async function audit(env, user, action, target, detail) {
  await env.DB.prepare('INSERT INTO audit_log (at, user_id, action, target, detail) VALUES (?,?,?,?,?)').bind(now(), user?.id || null, action, target || null, detail ? String(detail).slice(0, 2000) : null).run();
}
const str = (v, max = 500) => (v == null ? null : String(v).trim().slice(0, max) || null);
const httpsUrl = (v) => {
  if (!v) return null;
  try { const u = new URL(String(v).trim()); return u.protocol === 'https:' ? u.href : undefined; } catch { return undefined; }
};
const isEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Same-origin check for state-changing requests (CSRF defence in addition to SameSite cookies).
function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  return origin === new URL(req.url).origin;
}

async function rateLimit(env, key, limit, windowMs) {
  const k = await sha256(key);
  const row = await env.DB.prepare('SELECT window_start, count FROM login_attempts WHERE key = ?').bind(k).first();
  const t = now();
  if (!row || t - row.window_start > windowMs) {
    await env.DB.prepare('INSERT OR REPLACE INTO login_attempts (key, window_start, count) VALUES (?,?,1)').bind(k, t).run();
    return true;
  }
  if (row.count >= limit) return false;
  await env.DB.prepare('UPDATE login_attempts SET count = count + 1 WHERE key = ?').bind(k).run();
  return true;
}

async function startSession(env, userId) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?,?,?,?)').bind(await sha256(token), userId, now(), now() + SESSION_DAYS * 864e5).run();
  return sessionCookie(token, SESSION_DAYS * 86400);
}

// ---------- resources ----------
async function loadResource(env, id) {
  const r = await env.DB.prepare('SELECT * FROM resources WHERE id = ?').bind(id).first();
  if (!r) return null;
  r.formats = (await env.DB.prepare('SELECT kind, format, url, file_size, checked_at, check_ok FROM resource_formats WHERE resource_id = ? ORDER BY id').bind(id).all()).results;
  const rights = await env.DB.prepare('SELECT r.*, u.email AS reviewer FROM rights r LEFT JOIN users u ON u.id = r.reviewer_id WHERE resource_id = ?').bind(id).first();
  r.rights = rights || { status: 'unknown' };
  return r;
}
function publicResource(r) {
  const { created_by, ...rest } = r;
  if (rest.rights) delete rest.rights.reviewer_id, delete rest.rights.reviewer;
  // Downloads are exposed only when the rights allow them.
  rest.formats = rest.formats.filter((f) => f.check_ok !== 0 && (f.kind !== 'download' || DOWNLOADABLE_RIGHTS.includes(rest.rights.status)));
  return rest;
}

async function saveResource(env, user, id, body) {
  const existing = id ? await loadResource(env, id) : null;
  if (id && !existing) return err(404, 'Not found');
  const title = str(body.title, 500);
  if (!title) return err(400, 'Title is required');
  const type = TYPES.includes(body.type) ? body.type : 'book';
  let status = STATUSES.includes(body.status) ? body.status : 'draft';
  const rights = body.rights || {};
  const rStatus = RIGHTS.includes(rights.status) ? rights.status : 'unknown';
  const urls = {};
  for (const k of ['source_url', 'license_url']) {
    urls[k] = httpsUrl(rights[k]);
    if (urls[k] === undefined) return err(400, `Rights ${k.replace('_', ' ')} must be an https URL`);
  }
  const cover = httpsUrl(body.cover_url);
  if (cover === undefined) return err(400, 'Cover URL must be https');
  const formats = [];
  for (const f of Array.isArray(body.formats) ? body.formats.slice(0, 30) : []) {
    const url = httpsUrl(f.url);
    if (!url) return err(400, `Format URL must be https: ${String(f.url).slice(0, 80)}`);
    const kind = FORMAT_KINDS.includes(f.kind) ? f.kind : 'external';
    formats.push({ kind, format: str(f.format, 40), url, file_size: str(f.file_size, 20) });
  }
  // Rights rules
  if (formats.some((f) => f.kind === 'download') && !DOWNLOADABLE_RIGHTS.includes(rStatus))
    return err(400, `Downloads are not allowed with rights status “${rStatus}”. Use an external link instead.`);
  // Workflow permissions
  const canPublish = ['admin', 'reviewer'].includes(user.role);
  if (['approved', 'published'].includes(status) && !canPublish) return err(403, 'Only reviewers and admins can approve or publish');
  if (status === 'published' && rStatus === 'unknown') return err(400, 'Resources with unknown rights cannot be published');
  if (status === 'published' && !rights.verify && !existing?.rights?.verified_at) return err(400, 'Rights must be verified by a reviewer before publishing');
  if (rights.verify && !canPublish) return err(403, 'Only reviewers and admins can verify rights');
  if (existing && existing.status === 'published' && !canPublish && status !== existing.status) return err(403, 'Only reviewers and admins can change a published resource’s status');

  const t = now();
  const fields = {
    type, title, original_title: str(body.original_title), authors: str(body.authors), translators: str(body.translators), editors: str(body.editors), narrator: str(body.narrator),
    publisher: str(body.publisher), year: str(body.year, 12), original_date: str(body.original_date, 40), edition: str(body.edition, 80), isbn: str(body.isbn, 20)?.replace(/[^0-9Xx]/g, '') || null,
    language: str(body.language, 12), original_language: str(body.original_language, 12), category: str(body.category, 60), subcategory: str(body.subcategory, 80), subjects: str(body.subjects, 1000), tags: str(body.tags, 500),
    description: str(body.description, 5000), description_ai: body.description_ai ? 1 : 0, author_bio: str(body.author_bio, 3000),
    cover_url: cover, page_count: Number.parseInt(body.page_count, 10) || null, duration: str(body.duration, 40), difficulty: ['beginner', 'intermediate', 'advanced'].includes(body.difficulty) ? body.difficulty : null,
    status, updated_at: t,
  };
  if (status === 'published' && existing?.status !== 'published') fields.published_at = t;
  // Duplicate check by ISBN
  if (fields.isbn) {
    const dup = await env.DB.prepare('SELECT id FROM resources WHERE isbn = ? AND id != ?').bind(fields.isbn, id || '').first();
    if (dup) return err(409, `A resource with ISBN ${fields.isbn} already exists (${dup.id}). Add formats to that profile instead.`);
  }
  const rid = id || uuid();
  const stmts = [];
  if (existing) {
    const keys = Object.keys(fields);
    stmts.push(env.DB.prepare(`UPDATE resources SET ${keys.map((k) => k + ' = ?').join(', ')} WHERE id = ?`).bind(...keys.map((k) => fields[k]), rid));
  } else {
    const all = { id: rid, ...fields, created_by: user.id, created_at: t };
    const keys = Object.keys(all);
    stmts.push(env.DB.prepare(`INSERT INTO resources (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`).bind(...keys.map((k) => all[k])));
  }
  stmts.push(env.DB.prepare('DELETE FROM resource_formats WHERE resource_id = ?').bind(rid));
  for (const f of formats) stmts.push(env.DB.prepare('INSERT INTO resource_formats (resource_id, kind, format, url, file_size) VALUES (?,?,?,?,?)').bind(rid, f.kind, f.format, f.url, f.file_size));
  const verifiedAt = rights.verify ? t : existing?.rights?.verified_at || null;
  const reviewer = rights.verify ? user.id : existing?.rights?.reviewer_id || null;
  stmts.push(env.DB.prepare('INSERT OR REPLACE INTO rights (resource_id, status, cc_license, source_url, license_url, institution, attribution, commercial, verified_at, reviewer_id) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(rid, rStatus, str(rights.cc_license, 60), urls.source_url, urls.license_url, str(rights.institution, 200), str(rights.attribution, 500), str(rights.commercial, 300), verifiedAt, reviewer));
  await env.DB.batch(stmts);
  await audit(env, user, existing ? 'resource.update' : 'resource.create', rid, `${title} | status=${status} | rights=${rStatus}${rights.verify ? ' (verified)' : ''} | formats=${formats.length}`);
  return json({ id: rid, status });
}

// ---------- reader proxy ----------
async function readGutenberg(env, ctx, id) {
  if (!/^\d{1,6}$/.test(id)) return err(400, 'Invalid id');
  // Books left out under the content policy (scripts/lib/content-policy.mjs) are not served by the reader either.
  try {
    const blocked = await (await env.ASSETS.fetch(new URL('/data/blocked-pg.json', ctx.request.url))).json();
    if (blocked.includes(Number(id))) return err(404, 'This book is not available in NIMONAS LIBRARY');
  } catch { /* list missing: serve as before */ }
  const origin = (env.GUTENBERG_ORIGIN || 'https://www.gutenberg.org').replace(/\/$/, '');
  const cacheKey = new Request(`https://reader-cache.nimonas/${id}?o=${encodeURIComponent(origin)}`);
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const hit = cache && (await cache.match(cacheKey));
  if (hit) return hit;
  const src = `${origin}/cache/epub/${id}/pg${id}-images.html`;
  const r = await fetch(src, { headers: { 'user-agent': 'NIMONAS-World-Library-Reader/1.0 (+https://nimonaslibrary.com/about/)' }, redirect: 'follow' });
  if (!r.ok) return err(502, `Source returned ${r.status}`);
  const raw = await r.text();
  if (raw.length > 15e6) return err(413, 'Book too large for the online reader');
  const title = (raw.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || `Project Gutenberg #${id}`).replace(/\s+/g, ' ').replace(/\s*\|\s*Project Gutenberg\s*$/i, '').trim();
  const bodyHtml = raw.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || raw;
  const base = src.slice(0, src.lastIndexOf('/') + 1);
  const html = await sanitize(bodyHtml, base);
  const res = json({ id: Number(id), title: decodeEntities(title), html, source: `https://www.gutenberg.org/ebooks/${id}`, rights: 'Public domain in the USA. This edition is reproduced from Project Gutenberg with its licence intact.' }, 200, { 'cache-control': 'public, max-age=86400' });
  if (cache) ctx.waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
const decodeEntities = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const DROP = 'script,style,iframe,object,embed,form,input,button,link,meta,base,svg,math,noscript,frame,frameset,applet';
const URL_ATTRS = ['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'background'];
async function sanitize(fragment, base) {
  const rw = new HTMLRewriter()
    .on(DROP, { element: (e) => e.remove() })
    .on('*', {
      element(e) {
        for (const [name, value] of [...e.attributes]) {
          const n = name.toLowerCase();
          if (n.startsWith('on') || n === 'style' || n === 'srcset') { e.removeAttribute(name); continue; }
          if (URL_ATTRS.includes(n)) {
            const v = value.trim();
            if (/^(javascript|data|vbscript):/i.test(v)) { e.removeAttribute(name); continue; }
            if (n === 'src' && !/^https?:/i.test(v)) e.setAttribute(name, new URL(v, base).href);
            if (n === 'href' && !v.startsWith('#') && !/^https?:/i.test(v)) e.setAttribute(name, new URL(v, base).href);
          }
        }
      },
    })
    .on('a[href^="http"]', { element: (e) => { e.setAttribute('rel', 'noopener nofollow'); e.setAttribute('target', '_blank'); } });
  return rw.transform(new Response(fragment, { headers: { 'content-type': 'text/html; charset=utf-8' } })).text();
}

// ---------- router ----------
// Emails the admin when an advertising enquiry arrives. Uses the Resend API
// (RESEND_API_KEY secret, set in the Pages dashboard). Without the key it does
// nothing: the enquiry is still saved under Reports in the admin dashboard.
async function alertAdmin(env, type, url, details, email) {
  const key = env.RESEND_API_KEY;
  const to = String(env.ALERT_EMAIL || env.ADMIN_EMAILS || '').split(',').map((x) => x.trim()).filter(Boolean)[0];
  if (!key || !to) return;
  const space = url.replace(/^ad-space:/, '') || 'not chosen';
  const text = `New advertising enquiry on NIMONAS LIBRARY\n\nAd space: ${space}\nFrom: ${email}\n\n${details}\n\nReply to this email to answer the advertiser.\nAll enquiries: ${env.SITE_URL || 'https://nimonaslibrary.com'}/admin/`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.ALERT_FROM || 'NIMONAS LIBRARY <onboarding@resend.dev>', to: [to], reply_to: email || undefined, subject: `New ad enquiry: ${space}`, text }),
    });
    if (!r.ok) console.log('alert email failed', r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.log('alert email error', String(e)); }
}

export async function onRequest(context) {
  const { request: req, env } = context;
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const method = req.method;
  if (!env.DB) return err(500, 'Database binding DB is not configured');
  if (method !== 'GET' && method !== 'HEAD' && !sameOrigin(req)) return err(403, 'Cross-origin request refused');
  let body = {};
  if (['POST', 'PUT'].includes(method)) {
    const text = await req.text();
    if (text.length > 200000) return err(413, 'Request too large');
    try { body = text ? JSON.parse(text) : {}; } catch { return err(400, 'Invalid JSON'); }
  }
  try {
    const [a, b, c] = parts;

    // --- auth ---
    if (a === 'auth') {
      if (b === 'me' && method === 'GET') return json({ user: await getUser(env, req) });
      if (b === 'register' && method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase();
        const pw = String(body.password || '');
        if (!isEmail(email)) return err(400, 'Please enter a valid email address');
        if (pw.length < 10 || pw.length > 200) return err(400, 'Password must be at least 10 characters');
        const ip = req.headers.get('cf-connecting-ip') || 'local';
        if (!(await rateLimit(env, 'reg|' + ip, 10, 3600e3))) return err(429, 'Too many sign-ups from this network. Try again later.');
        if (await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()) return err(409, 'An account with this email already exists');
        const { hash, salt, iter } = await hashPassword(pw);
        const admins = String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
        const role = admins.includes(email) ? 'admin' : 'reader';
        const id = uuid();
        await env.DB.prepare('INSERT INTO users (id, email, display_name, pw_hash, pw_salt, pw_iter, role, created_at) VALUES (?,?,?,?,?,?,?,?)').bind(id, email, str(body.display_name, 60), hash, salt, iter, role, now()).run();
        if (role === 'admin') await audit(env, { id }, 'user.bootstrap_admin', id, email);
        return json({ ok: true, user: { id, email, role } }, 201, { 'set-cookie': await startSession(env, id) });
      }
      if (b === 'login' && method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase();
        const ip = req.headers.get('cf-connecting-ip') || 'local';
        if (!(await rateLimit(env, 'login|' + email + '|' + ip, 8, 900e3))) return err(429, 'Too many attempts. Wait 15 minutes and try again.');
        const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
        const check = await hashPassword(String(body.password || ''), u?.pw_salt || 'AAAAAAAAAAAAAAAAAAAAAA==', u?.pw_iter || PBKDF2_ITER);
        if (!u || !timingSafeEqual(check.hash, u.pw_hash)) return err(401, 'Email or password is incorrect');
        await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(now(), u.id).run();
        await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()).run();
        return json({ ok: true, user: { id: u.id, email: u.email, role: u.role } }, 200, { 'set-cookie': await startSession(env, u.id) });
      }
      if (b === 'logout' && method === 'POST') {
        const token = cookieOf(req);
        if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
        return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', 0) });
      }
      return err(404, 'Not found');
    }

    // --- personal library ---
    if (a === 'me') {
      const user = await getUser(env, req);
      if (!user) return err(401, 'Sign in required');
      if (b === 'items' && method === 'GET') {
        const { results } = await env.DB.prepare('SELECT kind, key, value, deleted, updated_at FROM user_items WHERE user_id = ?').bind(user.id).all();
        return json({ items: results.map((r) => ({ ...r, value: r.value ? JSON.parse(r.value) : null })) });
      }
      if (b === 'items' && method === 'PUT') {
        const items = Array.isArray(body.items) ? body.items.slice(0, 200) : [];
        const KINDS = ['bookmark', 'progress', 'history', 'journey', 'setting', 'list'];
        const stmts = [];
        for (const it of items) {
          if (!KINDS.includes(it.kind)) continue;
          const v = JSON.stringify(it.value ?? null);
          if (v.length > 4000) continue;
          stmts.push(env.DB.prepare(`INSERT INTO user_items (user_id, kind, key, value, deleted, updated_at) VALUES (?,?,?,?,?,?)
            ON CONFLICT(user_id, kind, key) DO UPDATE SET value = excluded.value, deleted = excluded.deleted, updated_at = excluded.updated_at WHERE excluded.updated_at >= user_items.updated_at`)
            .bind(user.id, it.kind, String(it.key).slice(0, 200), v, it.deleted ? 1 : 0, Number(it.at) || now()));
        }
        if (stmts.length) await env.DB.batch(stmts);
        return json({ ok: true, saved: stmts.length });
      }
      return err(404, 'Not found');
    }

    // --- anonymous usage events ---
    if (a === 'events' && method === 'POST') {
      const EV = ['download', 'read', 'reader', 'search', 'listen', 'video'];
      if (!EV.includes(body.event)) return json({ ok: false });
      const day = new Date().toISOString().slice(0, 10);
      const query = body.event === 'search' ? String(body.query || '').toLowerCase().trim().slice(0, 120) : '';
      await env.DB.prepare(`INSERT INTO events (day, event, resource, query, zero_results, n) VALUES (?,?,?,?,?,1)
        ON CONFLICT(day, event, resource, query) DO UPDATE SET n = n + 1`).bind(day, body.event, String(body.resource || '').slice(0, 80), query, body.event === 'search' && Number(body.results) === 0 ? 1 : 0).run();
      return json({ ok: true });
    }

    // --- reports & suggestions ---
    if (a === 'reports' && method === 'POST') {
      const TYPES_R = ['copyright', 'metadata', 'broken', 'harmful', 'suggest', 'advertise'];
      if (!TYPES_R.includes(body.type)) return err(400, 'Choose a report type');
      let details = str(body.details, 4000);
      if (!details || details.length < 5) return err(400, 'Please describe the issue');
      if (body.email && !isEmail(body.email)) return err(400, 'Email address is not valid');
      if (body.type === 'advertise' && !body.email) return err(400, 'Please give your email so we can reply');
      if (body.type === 'advertise' && body.halal !== 'yes') return err(400, 'Please confirm that your ad follows our halal advertising policy');
      if (body.type === 'advertise') details = str('[Advertiser confirmed the halal advertising policy]\n' + details, 4000);
      const ip = req.headers.get('cf-connecting-ip') || 'local';
      if (!(await rateLimit(env, 'report|' + ip, 20, 3600e3))) return err(429, 'Too many reports. Try again later.');
      await env.DB.prepare('INSERT INTO reports (type, url, details, email, created_at) VALUES (?,?,?,?,?)').bind(body.type, str(body.url, 500), details, str(body.email, 254), now()).run();
      if (body.type === 'advertise') context.waitUntil(alertAdmin(env, body.type, str(body.url, 500), details, str(body.email, 254)));
      return json({ ok: true }, 201);
    }

    // --- public managed resources ---
    if (a === 'resources' && method === 'GET') {
      if (b) {
        const r = await loadResource(env, b);
        if (!r || r.status !== 'published') return err(404, 'Not found');
        return json({ item: publicResource(r) });
      }
      const { results } = await env.DB.prepare(`SELECT r.id, r.type, r.title, r.authors, r.subjects, r.tags, r.language, r.category, substr(r.description,1,300) AS description FROM resources r WHERE r.status = 'published' ORDER BY r.published_at DESC LIMIT 5000`).all();
      return json({ items: results }, 200, { 'cache-control': 'public, max-age=300' });
    }

    // --- reader ---
    if (a === 'read' && b === 'gutenberg' && c && method === 'GET') return readGutenberg(env, context, c);

    // --- admin ---
    if (a === 'admin') {
      const user = await getUser(env, req);
      if (!user) return err(401, 'Sign in required');
      if (!['admin', 'editor', 'reviewer'].includes(user.role)) return err(403, 'Staff access required');
      if (b === 'stats' && method === 'GET') {
        const since = new Date(now() - 30 * 864e5).toISOString().slice(0, 10);
        const [byStatus, total, reports, users, ev, failed, top] = await Promise.all([
          env.DB.prepare('SELECT status, COUNT(*) n FROM resources GROUP BY status').all(),
          env.DB.prepare('SELECT COUNT(*) n FROM resources').first(),
          env.DB.prepare("SELECT COUNT(*) n FROM reports WHERE status IN ('open','in_progress')").first(),
          env.DB.prepare('SELECT COUNT(*) n FROM users').first(),
          env.DB.prepare('SELECT event, SUM(n) n FROM events WHERE day >= ? GROUP BY event').bind(since).all(),
          env.DB.prepare("SELECT query, SUM(n) n FROM events WHERE day >= ? AND event = 'search' AND zero_results = 1 GROUP BY query ORDER BY n DESC LIMIT 20").bind(since).all(),
          env.DB.prepare("SELECT resource, SUM(n) n FROM events WHERE day >= ? AND resource != '' GROUP BY resource ORDER BY n DESC LIMIT 20").bind(since).all(),
        ]);
        let staticRecords = null;
        try { staticRecords = (await (await env.ASSETS.fetch(new URL('/data/build-report.json', req.url))).json()).catalogue_records; } catch {}
        return json({
          static_records: staticRecords, resources_total: total.n, open_reports: reports.n, users: users.n,
          by_status: Object.fromEntries(byStatus.results.map((r) => [r.status, r.n])),
          events: Object.fromEntries(ev.results.map((r) => [r.event, r.n])), failed_searches: failed.results, top_resources: top.results,
        });
      }
      if (b === 'resources') {
        if (method === 'GET' && !c) {
          const st = STATUSES.includes(url.searchParams.get('status')) ? url.searchParams.get('status') : null;
          const q = (url.searchParams.get('q') || '').slice(0, 100);
          const { results } = await env.DB.prepare(`SELECT r.id, r.title, r.authors, r.type, r.status, r.updated_at, g.status AS rights_status FROM resources r LEFT JOIN rights g ON g.resource_id = r.id
            WHERE (?1 IS NULL OR r.status = ?1) AND (?2 = '' OR r.title LIKE '%' || ?2 || '%' OR r.authors LIKE '%' || ?2 || '%' OR r.isbn = ?2) ORDER BY r.updated_at DESC LIMIT 500`).bind(st, q).all();
          return json({ items: results });
        }
        if (method === 'GET' && c) { const r = await loadResource(env, c); return r ? json({ item: r }) : err(404, 'Not found'); }
        if (method === 'POST' && !c) return saveResource(env, user, null, body);
        if (method === 'PUT' && c) return saveResource(env, user, c, body);
      }
      if (b === 'reports') {
        if (method === 'GET') return json({ items: (await env.DB.prepare('SELECT * FROM reports ORDER BY created_at DESC LIMIT 500').all()).results });
        if (method === 'PUT' && c) {
          const st = ['open', 'in_progress', 'resolved', 'rejected'].includes(body.status) ? body.status : null;
          if (!st) return err(400, 'Invalid status');
          await env.DB.prepare('UPDATE reports SET status = ? WHERE id = ?').bind(st, Number(c)).run();
          await audit(env, user, 'report.status', c, st);
          return json({ ok: true });
        }
      }
      if (b === 'audit' && method === 'GET') {
        return json({ items: (await env.DB.prepare('SELECT a.*, u.email FROM audit_log a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.at DESC LIMIT 500').all()).results });
      }
      if (b === 'users') {
        if (user.role !== 'admin') return err(403, 'Admins only');
        if (method === 'GET') return json({ items: (await env.DB.prepare('SELECT id, email, display_name, role, created_at, last_login_at FROM users ORDER BY created_at DESC LIMIT 1000').all()).results });
        if (method === 'PUT' && c) {
          if (!ROLES.includes(body.role)) return err(400, 'Invalid role');
          if (c === user.id) return err(400, 'You cannot change your own role');
          await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(body.role, c).run();
          await audit(env, user, 'user.role', c, body.role);
          return json({ ok: true });
        }
      }
      return err(404, 'Not found');
    }
    return err(404, 'Not found');
  } catch (e) {
    console.error(e);
    return err(500, 'Server error');
  }
}
