// Bundles every file in ./site into one Worker script (dist/worker.js), so no separate asset upload is needed.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, 'site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const BIN = new Set(['.png', '.ico', '.jpg', '.webp']);
const files = {};
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) { walk(full); continue; }
    if (f === '_headers' || f === '_redirects') continue;
    const rel = '/' + path.relative(src, full).split(path.sep).join('/');
    const ext = path.extname(f).toLowerCase(), bin = BIN.has(ext);
    files[rel] = { t: TYPES[ext] || 'application/octet-stream', b: bin, d: fs.readFileSync(full, bin ? 'base64' : 'utf8') };
  }
})(src);
const code = `const FILES = ${JSON.stringify(files)};
const bin = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const BASE = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000',
};
function send(req, p, status) {
  const f = FILES[p];
  const h = { ...BASE, 'content-type': f.t, 'cache-control': p.startsWith('/assets/') ? 'public, max-age=86400' : 'public, max-age=300' };
  return new Response(req.method === 'HEAD' ? null : (f.b ? bin(f.d) : f.d), { status, headers: h });
}
export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.hostname !== 'atlas.nimonas.net') return Response.redirect('https://atlas.nimonas.net' + url.pathname + url.search, 301);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    let p;
    try { p = decodeURIComponent(url.pathname); } catch { p = url.pathname; }
    if (FILES[p]) {
      if (p.endsWith('/index.html')) return Response.redirect(url.origin + p.slice(0, -10) + url.search, 301);
      return send(req, p, 200);
    }
    if (p.endsWith('/') && FILES[p + 'index.html']) return send(req, p + 'index.html', 200);
    if (!p.endsWith('/') && FILES[p + '/index.html']) return Response.redirect(url.origin + p + '/' + url.search, 301);
    const low = p.toLowerCase();
    if (low !== p && (FILES[low] || FILES[low + 'index.html'] || FILES[low + '/index.html'])) return Response.redirect(url.origin + (FILES[low + '/index.html'] ? low + '/' : low) + url.search, 301);
    return send(req, '/404.html', 404);
  },
};
`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'worker.js'), code);
console.log(Object.keys(files).length + ' files, ' + (code.length / 1024).toFixed(0) + ' KB');
