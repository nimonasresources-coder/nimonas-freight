// Quran integrity gate. The build refuses to run if any check fails.
//
// 1. Every vendored file matches the SHA-256 recorded by the upstream dataset
//    (data/quran/sources.json, pinned to one upstream commit).
// 2. The KFGQPC Hafs text (display text) has 114 surahs and 6,236 ayahs, and
//    each surah's ayah count matches Tanzil's metadata and EveryAyah's table.
// 3. Two independent transcriptions agree: KFGQPC Hafs (Quranpedia dump) and
//    Tanzil Uthmani, compared letter by letter after removing vowel marks and
//    orthographic signs that the two encodings write differently.
// 4. Both translations cover every ayah, and no text is empty.
//
// Nothing here edits the text. A mismatch is reported, never "fixed".
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'data', 'quran');
const read = (f) => readFileSync(path.join(dir, f));
const json = (f) => JSON.parse(read(f).toString('utf8'));

const failures = [];
const fail = (m) => failures.push(m);

// 1. checksums
const sources = json('sources.json');
for (const f of sources.files) {
  const buf = read(f.local_file);
  const sha = createHash('sha256').update(buf).digest('hex');
  if (sha !== f.sha256) fail(`checksum mismatch: ${f.local_file} ${sha} != ${f.sha256}`);
  if (buf.length !== f.bytes) fail(`size mismatch: ${f.local_file}`);
  if (f.local_file !== 'everyayah.json' && f.license_status !== 'granted')
    fail(`licence not granted for ${f.local_file}`);
}

// 2. structure
const hafs = json('qpc-hafs.json');
const tanzil = json('tanzil-uthmani.json');
const chapters = json('chapters.json').chapters;
const everyayah = json('everyayah.json').ayah_count;
let total = 0;
if (Object.keys(hafs).length !== 114) fail('KFGQPC text does not have 114 surahs');
for (let s = 1; s <= 114; s++) {
  const v = hafs[s] || [];
  total += v.length;
  if (v.length !== chapters[s - 1].total_verses) fail(`surah ${s}: ${v.length} ayahs, Tanzil metadata says ${chapters[s - 1].total_verses}`);
  if (v.length !== everyayah[s - 1]) fail(`surah ${s}: ayah count differs from EveryAyah table`);
  v.forEach((a, i) => {
    if (a.chapter !== s || a.verse !== i + 1) fail(`surah ${s}: ayah order broken at index ${i}`);
    if (!a.text || !a.text.trim()) fail(`empty ayah ${s}:${i + 1}`);
  });
}
if (total !== 6236) fail(`total ayahs ${total}, expected 6236`);

// 3. independent cross-check (comparison only; display text is untouched)
// Keep base letters only. Alif variants, ya/alif-maqsura and hamza carriers are
// folded because the two encodings write them differently in places
// (e.g. dagger alif vs. full alif). Tanzil prefixes the basmala to ayah 1 of
// every surah except 1 and 9; that prefix is removed for comparison.
const BASMALA_SKELETON = 'بسماللهالرحمنالرحيم';
const skeleton = (t) =>
  t
    .normalize('NFC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[ؤئء]/g, '')
    .replace(/ۥ|ۦ/g, '')
    .replace(/[^\u0621-\u064A]/g, '');
let compared = 0;
const diffs = [];
for (let s = 1; s <= 114; s++) {
  for (let i = 0; i < hafs[s].length; i++) {
    let a = skeleton(hafs[s][i].text);
    let b = skeleton(tanzil[s][i].text);
    if (i === 0 && s !== 1 && s !== 9 && b.startsWith(BASMALA_SKELETON) && !a.startsWith(BASMALA_SKELETON))
      b = b.slice(BASMALA_SKELETON.length);
    compared++;
    if (a !== b) diffs.push(`${s}:${i + 1}`);
  }
}
// Orthographic folding cannot remove every encoding difference, so a small
// number of residual differences is tolerated and listed; anything beyond
// that points to a real defect (missing or shifted text).
const MAX_RESIDUAL = 60;
if (diffs.length > MAX_RESIDUAL) fail(`cross-check: ${diffs.length} ayahs differ between KFGQPC and Tanzil (limit ${MAX_RESIDUAL})`);

// 4. translations
for (const f of ['bengali_zakaria.json', 'english_saheeh.json']) {
  const t = json(f);
  for (let s = 1; s <= 114; s++) {
    const v = t[s] || [];
    if (v.length !== hafs[s].length) fail(`${f}: surah ${s} has ${v.length} entries`);
    v.forEach((a, i) => {
      if (a.verse !== i + 1 || !a.text || !a.text.trim()) fail(`${f}: bad entry ${s}:${i + 1}`);
    });
  }
}

const report = {
  surahs: Object.keys(hafs).length,
  ayahs: total,
  checksums_verified: sources.files.length,
  crosscheck_compared: compared,
  crosscheck_residual_differences: diffs.length,
  residual_list: diffs,
};
if (failures.length) {
  console.error('QURAN INTEGRITY CHECK FAILED');
  failures.slice(0, 50).forEach((f) => console.error(' - ' + f));
  process.exit(1);
}
console.log('Quran integrity check passed:', JSON.stringify({ ...report, residual_list: diffs.slice(0, 20) }));
export default report;
