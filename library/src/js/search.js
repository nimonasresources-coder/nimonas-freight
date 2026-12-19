// Client search engine: multilingual, typo-tolerant, synonym-aware.
// Searches only real records: catalogue, surahs, directories. Never invents results.
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('the a an of and to in on for about book books best introduction intro with by is how what learn'.split(' '));
// Cross-language and concept synonyms (interface-level vocabulary, not religious content).
const SYN = {
  economics: ['economic', 'economy', 'political economy', 'commerce', 'wealth', 'অর্থনীতি', 'اقتصاد'],
  history: ['historical', 'civilization', 'civilisation', 'ইতিহাস', 'تاريخ'],
  islam: ['islamic', 'muslim', 'quran', 'koran', 'ইসলাম', 'ইসলামি', 'اسلام'],
  quran: ['koran', 'qur', 'quran', 'কুরআন', 'কোরআন', 'قران', 'surah', 'sura'],
  psychology: ['mind', 'mental', 'মনোবিজ্ঞান', 'علم النفس'],
  philosophy: ['ethics', 'logic', 'দর্শন', 'فلسفه'],
  science: ['scientific', 'natural history', 'physics', 'biology', 'বিজ্ঞান', 'علوم'],
  children: ['juvenile', 'kids', 'fairy tales', 'children s stories', 'শিশু', 'اطفال'],
  poetry: ['poems', 'verse', 'কবিতা', 'شعر'],
  war: ['warfare', 'military', 'battles', 'যুদ্ধ'],
  trade: ['commerce', 'economics'],
  arabic: ['arab', 'arabs', 'আরবি', 'عربي'],
  evolution: ['natural selection', 'darwin'],
  novel: ['fiction', 'novels', 'উপন্যাস'],
  mathematics: ['math', 'maths', 'geometry', 'arithmetic', 'algebra', 'গণিত', 'رياضيات'],
};
Object.assign(SYN, {
  audiobook: ['audiobooks', 'audio', 'listen', 'অডিওবই', 'অডিওবুক', 'অডিও', 'শুনুন', 'كتب صوتية'],
  novel: ['fiction', 'novels', 'উপন্যাস', 'upanyas', 'uponnash'],
  poetry: ['poems', 'verse', 'কবিতা', 'kobita', 'kabita', 'شعر'],
  story: ['stories', 'golpo', 'galpa', 'গল্প'],
  tagore: ['rabindranath', 'thakur', 'রবীন্দ্রনাথ', 'ঠাকুর', 'robindronath', 'rabindra', 'robindro', 'রবীন্দ্র'],
  sarat: ['sorot', 'shorot', 'sharat', 'saratchandra', 'sorotchondro', 'শরৎচন্দ্র', 'শরৎ'],
  chandra: ['chondro', 'chandro', 'chondra', 'চন্দ্র'],
  bankim: ['bonkim', 'bankimchandra', 'বঙ্কিমচন্দ্র', 'বঙ্কিম'],
  nazrul: ['nojrul', 'nozrul', 'najrul', 'নজরুল'],
  bibhutibhushan: ['bibhuti', 'bibhutibhushon', 'বিভূতিভূষণ'],
  jibanananda: ['jibonanondo', 'jibananda', 'জীবনানন্দ'],
});
// Sound-alike key for words typed in English letters, so "devdas" finds "debadas" and
// "pather panchali" finds "pather pachali" (Bangla titles romanised on Wikisource).
const phon = (t) => /^[a-z]+$/.test(t) ? t.replace(/ph/g, 'f').replace(/v/g, 'b').replace(/w/g, 'o').replace(/z/g, 'j').replace(/y/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks')
  .replace(/([bcdgjkpt])h/g, '$1').replace(/sh/g, 's').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ou/g, 'o').replace(/ng(?=[kg])/g, 'n')
  .replace(/(.)\1+/g, '$1').replace(/(?<=[^aeiou])[ao](?=[^aeiou])/g, '').replace(/[ao]$/, '') : '';
const expand = (tok) => {
  const out = new Set([tok]);
  for (const [k, vs] of Object.entries(SYN)) {
    const all = [k, ...vs].map(norm);
    if (all.includes(tok)) all.forEach((v) => out.add(v));
  }
  return [...out];
};
function lev1(a, b) { // true if edit distance <= 1 (with transposition)
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

let indexPromise;
export function loadIndex() {
  indexPromise ||= Promise.all([
    fetch('/data/catalog.json').then((r) => r.json()),
    fetch('/data/surahs.json').then((r) => r.json()),
    fetch('/data/categories.json').then((r) => r.json()),
    fetch('/data/archive-bn.json').then((r) => (r.ok ? r.json() : [])).catch(() => []),
    fetch('/api/resources?published=1').then((r) => (r.ok ? r.json() : { items: [] })).catch(() => ({ items: [] })),
    fetch('/data/articles.json').then((r) => (r.ok ? r.json() : [])).catch(() => []),
  ]).then(([cat, surahs, cats, ia, extra, arts]) => {
    const docs = [];
    for (const b of cat) docs.push({ type: b.ty === 'book' ? (b.o === 'bnws' ? 'বাংলা বই' : 'Book') : b.ty, pop: b.p || 0, title: b.t, sub: b.a.map((x) => x[0]).join(', '), href: `/book/${b.s}/`, x: b.x || '', f: [[b.t, 5], [b.a.map((x) => x[0]).join(' '), 5], [b.x || '', 4], [b.k.join(' '), 2], [b.c.join(' ').replace(/-/g, ' '), 1]] });
    for (const x of ia) docs.push({ type: 'বাংলা বই · Internet Archive', pop: 0, ext: true, title: x.t, sub: `${x.b} · ${x.y} · ${x.en} (${x.au}) · old scan at Internet Archive`, href: x.h, f: [[x.t, 5], [`${x.b} ${x.en} ${x.au}`, 5], [`${x.k} internet archive bangla translation বাংলা অনুবাদ`, 1]] });
    for (const x of arts) docs.push({ type: x.ty, pop: 0, ext: x.ty !== 'Audiobook', title: x.t, sub: x.s, href: x.h, f: [[x.t, 5], [x.s, 2], [x.k, 1]] });
    docs.push({ type: 'Guide', title: 'Articles & Essays · প্রবন্ধ ও নিবন্ধ', sub: 'Business, trade, shipping, literature, Islamic thought, philosophy, science', href: '/articles/', f: [['articles essays article essay prabandha প্রবন্ধ নিবন্ধ business trade shipping literature', 5]] });
    for (const r of extra.items || []) docs.push({ type: r.type, title: r.title, sub: r.authors || '', href: `/r/?id=${encodeURIComponent(r.id)}`, f: [[r.title, 5], [r.authors || '', 4], [(r.subjects || '') + ' ' + (r.tags || ''), 2], [r.description || '', 1]] });
    for (const s of surahs) docs.push({ type: 'Surah', title: `Surah ${s.tr} (${s.ar})`, sub: `${s.en} · ${s.v} ayahs`, href: `/quran/${s.n}/`, f: [[`${s.tr} ${s.tr.replace(/-/g, '')} ${s.ar} surah sura ${s.n}`, 6], [s.en, 3], ['quran koran কুরআন قران', 1]] });
    for (const c of cats) docs.push({ type: 'Category', title: c.name.en, sub: `${c.name.bn} · ${c.name.ar}`, href: c.slug === 'quran-islamic' ? '/quran/' : `/category/${c.slug}/`, f: [[`${c.name.en} ${c.name.bn} ${c.name.ar}`, 4], [c.subcategories.join(' '), 2]] });
    for (const c of cats) for (const x of c.subs || []) docs.push({ type: 'Category', title: `${x.en} · ${x.bn}`, sub: `${c.name.en} · ${c.name.bn} · ${x.n} titles`, href: `/category/${c.slug}/${x.key}/`, f: [[`${x.en} ${x.bn}`, 5], [`${c.name.en} ${c.name.bn}`, 1]] });
    docs.push({ type: 'Guide', title: 'The Holy Quran · কুরআন', sub: 'All 114 surahs: Arabic, English and Bangla translations, recitation', href: '/quran/', f: [['quran koran kuran quraan holy quran কুরআন কোরআন কুরআন শরীফ قران', 8]] });
    docs.push({ type: 'Guide', title: 'Why some modern writers are not here', sub: 'Kazi Nazrul Islam (free from 2037), Humayun Ahmed, Sunil Gangopadhyay, Samaresh Majumdar and other writers who died after 1965 are still under copyright: see when books become free', href: '/about/rights/', f: [['nazrul kazi nazrul islam নজরুল কাজী নজরুল ইসলাম nojrul bidrohi kobi বিদ্রোহী কবি humayun ahmed humayun ahmad হুমায়ূন আহমেদ sunil gangopadhyay সুনীল samaresh majumdar সমরেশ shirshendu শীর্ষেন্দু zafar iqbal জাফর ইকবাল imdadul haq milon taslima selina hossain anisul hoque copyright modern writer', 5]] });
    docs.push({ type: 'Guide', title: 'Hadith Library', sub: 'Bukhari, Muslim, Sunan, Muwatta, Riyad as-Salihin', href: '/islamic/hadith/', f: [['hadith hadis হাদিস حديث sunnah bukhari muslim tirmidhi abu dawud nasai ibn majah muwatta riyad salihin nawawi forty', 5]] });
    docs.push({ type: 'Guide', title: 'Tafsir Library', sub: 'Ibn Kathir, al-Tabari, al-Qurtubi, al-Saʿdi, Jalalayn', href: '/islamic/tafsir/', f: [['tafsir tafseer তাফসির تفسير commentary ibn kathir tabari qurtubi saadi jalalayn', 5]] });
    for (const d of docs) {
      d.tokens = d.f.map(([text, w]) => [norm(text).split(' ').filter(Boolean), w]);
      d.full = norm(d.f.map((x) => x[0]).join(' '));
      d.ph = new Set(norm(d.f.slice(0, 3).map((x) => x[0]).join(' ')).split(' ').map(phon).filter((p) => p.length >= 3));
    }
    return docs;
  });
  return indexPromise;
}

export async function search(q, limit = 50) {
  const docs = await loadIndex();
  const nq = norm(q);
  if (!nq) return [];
  let toks = nq.split(' ').filter((t) => !STOP.has(t));
  if (!toks.length) toks = nq.split(' ');
  const groups = toks.map(expand);
  const direct = [], soundAlike = [];
  for (const d of docs) {
    let score = 0, matched = 0, usedSound = false, weak = false;
    for (const g of groups) {
      let best = 0;
      for (const [tokens, w] of d.tokens) {
        for (const t of tokens) {
          for (const v of g) {
            let s = 0;
            if (v.includes(' ')) { if (d.full.includes(v)) s = 1; }
            else if (t === v) s = 1;
            else if (v.length >= 3 && t.startsWith(v)) s = 0.75;
            else if (v.length >= 5 && lev1(t, v)) s = 0.5;
            if (s * w > best) best = s * w;
          }
        }
      }
      if (!best && d.ph.size) {
        // Sound-alike match on titles, writers and their romanised names (a fallback, scored below real matches).
        for (const v of g) {
          const pv = phon(v);
          if (pv.length < 3) continue;
          if (d.ph.has(pv)) { best = 2; break; }
          if (pv.length >= 5) for (const p of d.ph) if (p.length >= 5 && lev1(p, pv)) { best = 1; break; }
          if (best) break;
        }
        if (best) usedSound = true;
      }
      if (best) { matched++; score += best; if (best <= 2.5 && !usedSound) weak = true; }
    }
    if (!matched) continue;
    if (matched < groups.length && (weak || usedSound)) continue; // a typo-only or sound-alike hit on one word of several is noise
    if (matched < groups.length) score *= matched / groups.length / 2;
    if (d.full.includes(nq)) score += 4;
    const nt = norm(d.title);
    if (nt === nq) score += 3;
    if (d.pop) score += Math.log10(1 + d.pop) * (usedSound ? 0.3 : 0.8); // Gutenberg 30-day downloads / Wikisource proofreading status
    if (usedSound && matched < groups.length) continue;
    (usedSound ? soundAlike : direct).push({ ...d, score });
  }
  direct.sort((a, b) => b.score - a.score);
  // Sound-alike results only fill in when the words themselves found little, so "rumi" never brings "room" or "Russia".
  const strong = direct.filter((d) => d.score >= 4).length;
  if (strong >= 6) return direct.slice(0, limit);
  soundAlike.sort((a, b) => b.score - a.score);
  return [...direct, ...soundAlike].slice(0, limit);
}
// Full Project Gutenberg English catalogue (on-demand pages at /ebook/<id>/). Loaded only when needed.
let fullPromise;
export function loadFull() {
  fullPromise ||= fetch('/data/eb/titles.tsv').then((r) => (r.ok ? r.text() : '')).then((t) => t.split('\n').filter(Boolean).map((l) => {
    const [id, title, sub, p] = l.split('\t');
    return { id, title, sub, pop: Number(p) || 0, nt: ' ' + norm(title) + ' ', na: ' ' + norm(sub) + ' ' };
  }));
  return fullPromise;
}
export async function searchFull(q, limit = 40) {
  const rows = await loadFull();
  const nq = norm(q);
  if (!nq) return [];
  let toks = nq.split(' ').filter((t) => !STOP.has(t));
  if (!toks.length) toks = nq.split(' ');
  const out = [];
  for (const r of rows) {
    let score = 0, ok = true;
    for (const t of toks) {
      const inT = r.nt.includes(' ' + t), inA = r.na.includes(' ' + t);
      if (!inT && !inA) { ok = false; break; }
      score += inT ? 5 : 4;
    }
    if (!ok) continue;
    if (r.nt.includes(' ' + nq)) score += 4;
    score += Math.log10(1 + r.pop) * 0.8;
    out.push({ type: 'Book', title: r.title, sub: r.sub, href: `/ebook/${r.id}/`, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
export { norm };
