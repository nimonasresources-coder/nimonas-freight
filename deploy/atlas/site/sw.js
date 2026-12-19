// NIMONAS Atlas service worker: pages you open keep working offline. The AI (/api/) always needs the network.
var V = 'atlas-20261219f';
var CORE = ['/', '/ask/', '/guides/', '/playbooks/', '/tools/', '/glossary/', '/search-index.json', '/favicon.svg'];
var OFFLINE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | NIMONAS Atlas</title>' +
  '<body style="margin:0;font:17px/1.6 system-ui,sans-serif;background:#0a1424;color:#f4efe4;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px">' +
  '<div><div style="font-size:42px;color:#c8a24a">◆</div><h1 style="font:600 28px Georgia,serif;margin:8px 0">You are offline</h1>' +
  '<p style="max-width:420px;color:#c9c3b5">This page has not been saved on this device yet. Pages you opened before still work. Connect to the internet to read this page or to ask Atlas AI.</p>' +
  '<p><a href="/" style="color:#e6cb7e">Go to the Atlas home page</a></p></div></body>';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function put(req, res) { if (res && res.ok && res.type === 'basic') { var c = res.clone(); caches.open(V).then(function (ca) { ca.put(req, c); }); } return res; }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') === 0 || u.pathname === '/sw.js') return;
  if (r.mode === 'navigate' || u.pathname === '/search-index.json') {
    // Network first, so readers always see the latest; cached copy when offline.
    e.respondWith(fetch(r).then(function (res) { return put(r, res); }).catch(function () {
      return caches.match(r, { ignoreSearch: true }).then(function (m) {
        return m || (r.mode === 'navigate' ? new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error());
      });
    }));
    return;
  }
  // Assets are versioned (?v=), so the cache is safe: serve it, refresh in the background.
  e.respondWith(caches.match(r).then(function (m) {
    var net = fetch(r).then(function (res) { return put(r, res); }).catch(function () { return m; });
    return m || net;
  }));
});
