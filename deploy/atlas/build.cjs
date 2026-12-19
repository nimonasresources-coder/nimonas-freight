// Builds dist/files.js (every file in ./site) and dist/corpus.js (Ask Atlas knowledge) for src/worker.js.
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
// ---- knowledge corpus for Ask Atlas: one chunk per page section ----
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/<\/(p|li|tr|h3|dd|dt)>/g, '. ').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/\s*\.\s*\.(\s*\.)*/g, '.').replace(/\s+/g, ' ').replace(/ \./g, '.').trim();
const SKIP = /^\/(ask|404|privacy|terms|contact|disclaimer)\b|^\/index\.html$|\/index\.html$/;
const chunks = [];
for (const [p, f] of Object.entries(files)) {
  if (!p.endsWith('/index.html') || p === '/index.html' || /^\/(ask|privacy|terms|contact|disclaimer)\//.test(p)) continue;
  const url = p.slice(0, -10);
  const h = f.d;
  const title = strip((h.match(/<h1>([\s\S]*?)<\/h1>/) || [, ''])[1]);
  const desc = strip((h.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]);
  const kind = url.split('/')[1] || 'home';
  let art = (h.match(/<article class="prose">([\s\S]*?)<\/article>/) || [, ''])[1];
  if (url === '/glossary/') {
    for (const m of h.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)) chunks.push({ u: url, t: 'Glossary: ' + strip(m[1]), k: 'glossary', x: strip(m[1]) + ': ' + strip(m[2]) });
    continue;
  }
  if (!art) { // hub / tool pages: title + description + visible text of main
    const main = (h.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, ''])[1];
    chunks.push({ u: url, t: title, k: kind, x: (desc + ' ' + strip(main)).slice(0, 1500) });
    continue;
  }
  art = art.replace(/<div class="adslot">[\s\S]*?<\/div>/g, '').replace(/<p class="review">[\s\S]*?<\/p>/g, '').replace(/<aside[\s\S]*?<\/aside>/g, '').replace(/<section class="rel[\s\S]*$/, '');
  const parts = art.split(/(?=<h2[^>]*>)/);
  parts.forEach((part, i) => {
    const hm = part.match(/^<h2(?: id="([^"]+)")?[^>]*>([\s\S]*?)<\/h2>/);
    const head = hm ? strip(hm[2]) : '';
    const x = strip(part);
    if (x.length < 40 || /^(Read and use|Keep reading)$/i.test(head)) return;
    const big = x.length > 2600 ? x.slice(0, 2600) : x;
    chunks.push({ u: url + (hm && hm[1] ? '#' + hm[1] : ''), t: title + (head && i ? ' — ' + head : ''), k: kind, x: (i === 0 ? desc + ' ' : '') + big });
  });
}
const kb = JSON.parse(files['/assets/kb.json'].d);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'files.js'), 'export const FILES = ' + JSON.stringify(files) + ';\n');
fs.writeFileSync(path.join(__dirname, 'dist', 'corpus.js'), 'export const CHUNKS = ' + JSON.stringify(chunks) + ';\nexport const PLAYBOOKS = ' + JSON.stringify(kb.map((p) => ({ s: p.s, t: p.t, m: p.m, k: p.k }))) + ';\n');
console.log(Object.keys(files).length + ' files, ' + chunks.length + ' knowledge chunks');
