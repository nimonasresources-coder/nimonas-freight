/* NIMONAS LIBRARY app service worker. Scope: /app/ only, so the website itself is never affected.
   - App shell: network first (updates show at once), cache when offline or very slow.
   - Catalogue data (/data/*.json, /data/eb/*): served from cache instantly, refreshed in the background,
     so search and browsing work offline.
   - Site fonts: cache first. Covers and reading links are left to the browser. */
const V = 'v3';
const SHELL = 'nimonas-app-shell-' + V;
const DATA = 'nimonas-app-data-' + V;
const FONTS = 'nimonas-app-fonts-' + V;
const KEEP = [SHELL, DATA, FONTS];
const PRECACHE = ['/app/', '/app/app.css', '/app/app.js', '/app/manifest.webmanifest', '/app/icons/logo.svg', '/app/icons/icon-192.png'];
const DATA_FILES = ['/data/catalog.json', '/data/categories.json', '/data/surahs.json'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await Promise.all(PRECACHE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    const d = await caches.open(DATA);
    await Promise.all(DATA_FILES.map(async (u) => { if (!(await d.match(u))) await d.add(u).catch(() => {}); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('nimonas-app-') && !KEEP.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

async function networkFirst(req, key) {
  const c = await caches.open(SHELL);
  const cached = await c.match(key || req);
  try {
    const net = fetch(req);
    const res = await (cached ? Promise.race([net, timeout(3500)]) : net);
    if (res && res.ok) c.put(key || req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    return cached || Response.error();
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const c = await caches.open(cacheName);
  const key = new URL(req.url).pathname;
  const cached = await c.match(key);
  const refresh = fetch(req).then((res) => { if (res && res.ok) c.put(key, res.clone()); return res; }).catch(() => null);
  if (cached) return cached;
  return (await refresh) || Response.error();
}

async function cacheFirst(req, cacheName) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) c.put(req, res.clone()).catch(() => {});
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;
  if (req.mode === 'navigate') {
    if (p === '/app/' || p === '/app/index.html') e.respondWith(networkFirst(req, '/app/'));
    return;
  }
  // the main catalogue, plus the full Gutenberg list and its detail files (cached once used)
  if (DATA_FILES.includes(p) || p === '/data/eb/titles.tsv' || /^\/data\/eb\/\d+\.json$/.test(p)) { e.respondWith(staleWhileRevalidate(req, DATA)); return; }
  if (p.startsWith('/assets/fonts/')) { e.respondWith(cacheFirst(req, FONTS)); return; }
  if (p.startsWith('/app/') && p !== '/app/sw.js') e.respondWith(networkFirst(req, p));
});
