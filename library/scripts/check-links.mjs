// Link monitor. Tests every external download/read link and directory link,
// politely (one request at a time, with a delay), and writes data/link-status.json.
// The next build hides any format whose link failed and shows the check date.
// Usage: node scripts/check-links.mjs [--limit N] [--delay ms]
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadGutenberg } from './lib/catalog.mjs';
import { HADITH_COLLECTIONS, TAFSIR_WORKS, MEDIA_SOURCES } from './lib/directories.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? Number(process.argv[i + 1]) : d; };
const LIMIT = arg('limit', Infinity), DELAY = arg('delay', 1500);
const outFile = path.join(root, 'data', 'link-status.json');
const prev = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : { results: {} };

const urls = new Set();
for (const b of loadGutenberg(path.join(root, 'data', 'pg_catalog_extract.csv'))) for (const f of b.formats) urls.add(f.url);
for (const d of [...HADITH_COLLECTIONS, ...TAFSIR_WORKS]) for (const l of d.links) if (l.url.startsWith('http')) urls.add(l.url);
for (const m of MEDIA_SOURCES) urls.add(m.url);

const list = [...urls].sort((a, b) => (prev.results[a]?.at || '').localeCompare(prev.results[b]?.at || '')).slice(0, LIMIT);
const results = { ...prev.results };
let ok = 0, bad = 0, unreachable = 0;
for (const [i, url] of list.entries()) {
  let rec;
  try {
    let r = await fetch(url, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': 'NIMONAS-World-Library-LinkCheck/1.0' }, signal: AbortSignal.timeout(20000) });
    if (r.status === 405 || r.status === 403) r = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'NIMONAS-World-Library-LinkCheck/1.0', range: 'bytes=0-0' }, signal: AbortSignal.timeout(20000) });
    rec = { ok: r.status < 400, status: r.status, at: new Date().toISOString() };
  } catch (e) {
    // Network failure on our side is not evidence the link is broken: record it as unchecked.
    rec = { ok: null, status: 0, error: String(e.cause?.code || e.message).slice(0, 80), at: new Date().toISOString() };
  }
  if (rec.ok === null) { unreachable++; continue; }
  results[url] = rec;
  rec.ok ? ok++ : bad++;
  if ((i + 1) % 50 === 0) console.log(`${i + 1}/${list.length} checked`);
  await new Promise((r) => setTimeout(r, DELAY));
}
const tested = ok + bad;
if (tested) writeFileSync(outFile, JSON.stringify({ checked_at: new Date().toISOString().slice(0, 10), results }, null, 0));
console.log(JSON.stringify({ candidates: urls.size, attempted: list.length, ok, broken: bad, unreachable_from_here: unreachable, written: !!tested }));
if (unreachable === list.length) console.log('No link could be reached from this machine (network policy?). Nothing was recorded as verified or broken.');
