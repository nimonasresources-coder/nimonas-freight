// Adds hand-picked LibriVox recordings (by Internet Archive identifier) to data/librivox_audiobooks.json,
// marked `pinned` so they are always listed. Use for famous works the download ranking misses.
// Usage: node scripts/add-audiobooks.mjs id1 id2 ...
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const FILE = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'data', 'librivox_audiobooks.json');
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const secs = (l) => (String(l || '').includes(':') ? String(l).split(':').map(Number).reduce((a, b) => a * 60 + b, 0) : Math.round(Number(l) || 0));

const data = JSON.parse(readFileSync(FILE, 'utf8'));
for (const id of process.argv.slice(2)) {
  const m = await (await fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`)).json();
  const md = m.metadata || {};
  const desc = strip(md.description);
  const files = (m.files || []).filter((f) => /_64kb\.mp3$/i.test(f.name) && !/sample/i.test(f.name));
  if (!files.length) { console.warn('no 64kb mp3 files:', id); continue; }
  files.sort((a, b) => (Number(a.track) || 0) - (Number(b.track) || 0) || a.name.localeCompare(b.name, 'en', { numeric: true }));
  const item = {
    id,
    title: strip(arr(md.title)[0]).replace(/,? by [^,]+$/i, '').trim(),
    creator: strip(arr(md.creator)[0]),
    downloads: Number(md.downloads) || 0,
    reader: ((desc.match(/Read (?:in [A-Za-z]+ )?by ([^.]{2,80})\./i) || [])[1] || '').trim(),
    runtime: md.runtime || '',
    lang: /arab/i.test(arr(md.language)[0] || '') ? 'ar' : undefined,
    subjects: arr(md.subject).flatMap((s) => String(s).split(/[;,]/)).map((s) => s.trim()).filter((s) => s && !/librivox|audiobook|audio book/i.test(s)).slice(0, 8),
    about: desc.replace(/^Librivox recording of .*?\.\s*(\(Translated by [^)]*\)\s*)?(Read (?:in [A-Za-z]+ )?by [^.]*\.)?\s*/i, '').replace(/For further information.*$/i, '').slice(0, 600).trim(),
    librivox: (String(md.description || '').match(/https?:\/\/librivox\.org\/[^"'<\s]+/) || [])[0] || '',
    pinned: true,
    chapters: files.map((f) => ({ f: f.name, t: strip(f.title) || f.name.replace(/_64kb\.mp3$/i, '').replace(/_/g, ' '), s: secs(f.length) })),
  };
  data.items = data.items.filter((x) => x.id !== id);
  data.items.push(item);
  console.log('added', id, '|', item.title, '|', item.chapters.length, 'chapters');
}
writeFileSync(FILE, JSON.stringify(data));
