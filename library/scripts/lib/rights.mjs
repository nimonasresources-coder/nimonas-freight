// Copyright rule for NIMONAS LIBRARY (Bangladesh Copyright Act 2023 and Indian law: life + 60 years).
// A book is shown only if every author, translator and contributor whose death year is recorded died in
// 1965 or earlier; in 2026 that is everyone whose works are public domain in Bangladesh and India.
// Project Gutenberg's books are public domain in the USA, but a writer such as Bertrand Russell (died 1970)
// or Agatha Christie (died 1976) is still protected in Bangladesh, so those books wait for their year.
// Editors, illustrators and writers of introductions are not counted: the text itself is what we serve.
import { readFileSync } from 'node:fs';
export const LAST_DEATH_YEAR = new Date().getUTCFullYear() - 61; // 1965 in 2026
const COUNTED = /^(author|translator|contributor|compiler|adapter)$/;
// Bangla Wikisource records carry no dates: death and birth years come from Wikidata (scripts/import/bn-author-dates.sh).
const BN = JSON.parse(readFileSync(new URL('../../data/bn_author_dates.json', import.meta.url), 'utf8'));
const ANCIENT = new Set(BN.ancient);
const bnDigits = (s) => String(s || '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const deathOf = (a) => {
  const m = bnDigits(a.dates).match(/[-–]\s*(\d{3,4})\??\s*$/);
  if (m) return Number(m[1]);
  const n = a.sort || a.name;
  return BN.manual?.[n] ?? BN.manual?.[a.name] ?? BN.died[n] ?? BN.died[a.name] ?? null;
};
export function latestDeath(b) {
  let y = 0;
  for (const a of b.agents || []) {
    if (!COUNTED.test(a.role || 'author')) continue;
    const d = deathOf(a);
    if (d) y = Math.max(y, d);
  }
  return y;
}
// For a Bangla Wikisource book: the writers whose death year is not known and whose dates cannot make the book safe.
// A writer counts as free without a death year when born in 1855 or earlier, when the book was published by 1875,
// or when the writer's first book on Wikisource came out by 1890 (they would have to live 75 more years).
const FIRST = new Map();
export function noteBanglaFirstYears(records) {
  for (const r of records) { const y = Number((bnDigits(r.year).match(/\d{4}/) || [])[0]); if (!y) continue; for (const a of r.agents || []) { const n = a.sort || a.name; if (!FIRST.has(n) || FIRST.get(n) > y) FIRST.set(n, y); } }
}
function unverified(b) {
  if (b.origin !== 'bnws') return [];
  const y = Number((bnDigits(b.year).match(/\d{4}/) || [])[0]) || 0;
  if (y && y <= 1875) return [];
  const counted = (b.agents || []).filter((a) => COUNTED.test(a.role || 'author'));
  if (!counted.length) return y && y <= 1890 ? [] : ['(writer not named)'];
  return counted.filter((a) => {
    const n = a.sort || a.name;
    if (ANCIENT.has(a.name) || deathOf(a) !== null) return false;
    const born = BN.born[n] ?? BN.born[a.name];
    if (born !== undefined && born <= 1855) return false;
    return !((FIRST.get(n) || 9999) <= 1890);
  }).map((a) => a.name);
}
// Returns { died, freeFrom, who } when the book is still protected in Bangladesh,
// { unverified: true, who } when a Bangla writer's dates cannot be confirmed (left out until they are), otherwise null.
export function heldBack(b) {
  const died = latestDeath(b);
  if (died <= LAST_DEATH_YEAR) {
    const u = unverified(b);
    return u.length ? { died: null, freeFrom: null, unverified: true, who: u[0] } : null;
  }
  const who = (b.agents || []).filter((a) => COUNTED.test(a.role || 'author') && String(a.dates || '').includes(String(died).slice(-2))).map((a) => a.name)[0] || '';
  return { died, freeFrom: died + 61, who };
}
