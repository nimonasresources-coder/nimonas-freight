// Quality gate run after every build (part of `npm run build`, so CI will not deploy a failing site).
// Checks every built page: internal links and images resolve, each page has a title, description
// and exactly one <h1>, structured data parses, indexable page titles are unique, and ids are unique.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
// /app/ is served by the separate Worker "nimonas-library-app" (see deploy/worker on branch claude/gracious-dirac-a5xd2h).
const DYNAMIC = [/^\/app\//, /^\/api\//, /^\/ebook\//]; // served by Pages Functions
const NO_H1 = new Set(['/admin/', '/account/', '/r/', '/data/eb/template.html']); // filled in by scripts
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } })(dist);

const redirects = new Set(existsSync(path.join(dist, '_redirects')) ? readFileSync(path.join(dist, '_redirects'), 'utf8').split('\n').map((l) => l.split(' ')[0]).filter(Boolean) : []);
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const resolves = (href) => {
  let p = decode(href).split('#')[0].split('?')[0];
  if (!p || p === '/' || DYNAMIC.some((r) => r.test(p)) || redirects.has(p)) return true;
  try { p = decodeURIComponent(p); } catch { return false; }
  const fp = path.join(dist, p);
  return (existsSync(fp) && statSync(fp).isFile()) || existsSync(path.join(fp, 'index.html')) || existsSync(fp.replace(/\/$/, '') + '.html');
};

const problems = [];
const titles = new Map();
const add = (msg) => { if (problems.length < 200) problems.push(msg); };
for (const f of files) {
  const rel = '/' + path.relative(dist, f).replace(/index\.html$/, '');
  const s = readFileSync(f, 'utf8');
  for (const [, h] of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!resolves(h)) add(`${rel}: broken link ${h}`);
  if (rel === '/404.html' || rel === '/data/eb/template.html') continue;
  if (!/<title>[^<]+<\/title>/.test(s)) add(`${rel}: no <title>`);
  if (!/name="description" content="[^"]+"/.test(s)) add(`${rel}: no meta description`);
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 > 1 || (h1 === 0 && !NO_H1.has(rel))) add(`${rel}: ${h1} <h1> elements`);
  for (const [, j] of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j); } catch { add(`${rel}: invalid JSON-LD`); } }
  const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(ids).size !== ids.length) add(`${rel}: duplicate id attributes`);
  if (!/name="robots" content="noindex/.test(s)) { const t = (s.match(/<title>([^<]*)<\/title>/) || [])[1]; if (t) { if (titles.has(t)) add(`${rel}: same <title> as ${titles.get(t)}`); else titles.set(t, rel); } }
}
if (problems.length) { console.error(`Site check failed (${problems.length}${problems.length === 200 ? '+' : ''} problems):\n` + problems.join('\n')); process.exit(1); }
console.log(`Site check passed: ${files.length} pages, all internal links resolve, titles unique, structured data valid.`);
