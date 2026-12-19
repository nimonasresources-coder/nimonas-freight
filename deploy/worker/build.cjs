// Bundles every file in ../../app into one Worker script (dist/worker.js), so no separate asset upload is needed.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', '..', 'app');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const files = {};
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) { walk(full); continue; }
    const rel = '/app/' + path.relative(src, full).split(path.sep).join('/');
    const ext = path.extname(f), bin = ext === '.png';
    files[rel] = { t: TYPES[ext] || 'application/octet-stream', b: bin, d: fs.readFileSync(full, bin ? 'base64' : 'utf8') };
  }
})(src);
const API = fs.readFileSync(path.join(__dirname, 'api.js'), 'utf8');
const code = API + `
const FILES = ${JSON.stringify(files)};
const bin = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    let p = url.pathname;
    if (p === '/app/api/book') return bookApi(req, env, ctx);
    if (p === '/app') return Response.redirect(url.origin + '/app/' + url.search, 301);
    if (p.endsWith('/')) p += 'index.html';
    const f = FILES[p];
    if (!f || (req.method !== 'GET' && req.method !== 'HEAD')) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    const h = { 'content-type': f.t, 'x-content-type-options': 'nosniff', 'cache-control': p.startsWith('/app/icons/') ? 'public, max-age=86400' : 'no-cache' };
    if (p === '/app/sw.js') h['service-worker-allowed'] = '/app/';
    return new Response(req.method === 'HEAD' ? null : (f.b ? bin(f.d) : f.d), { headers: h });
  },
};
`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'worker.js'), code);
console.log(Object.keys(files).length + ' files, ' + (code.length / 1024).toFixed(0) + ' KB');
