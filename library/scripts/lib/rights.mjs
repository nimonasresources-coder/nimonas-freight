// Copyright rule for NIMONAS LIBRARY (Bangladesh Copyright Act 2023 and Indian law: life + 60 years).
// A book is shown only if every author, translator and contributor whose death year is recorded died in
// 1965 or earlier; in 2026 that is everyone whose works are public domain in Bangladesh and India.
// Project Gutenberg's books are public domain in the USA, but a writer such as Bertrand Russell (died 1970)
// or Agatha Christie (died 1976) is still protected in Bangladesh, so those books wait for their year.
// Editors, illustrators and writers of introductions are not counted: the text itself is what we serve.
export const LAST_DEATH_YEAR = new Date().getUTCFullYear() - 61; // 1965 in 2026
const COUNTED = /^(author|translator|contributor|compiler|adapter)$/;
export function latestDeath(b) {
  let y = 0;
  for (const a of b.agents || []) {
    if (!COUNTED.test(a.role || 'author')) continue;
    const m = String(a.dates || '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).match(/-\s*(\d{3,4})\??\s*$/);
    if (m) y = Math.max(y, Number(m[1]));
  }
  return y;
}
// Returns { died, freeFrom, who } when the book is still protected in Bangladesh, otherwise null.
export function heldBack(b) {
  const died = latestDeath(b);
  if (died <= LAST_DEATH_YEAR) return null;
  const who = (b.agents || []).filter((a) => COUNTED.test(a.role || 'author') && String(a.dates || '').includes(String(died).slice(-2))).map((a) => a.name)[0] || '';
  return { died, freeFrom: died + 61, who };
}
