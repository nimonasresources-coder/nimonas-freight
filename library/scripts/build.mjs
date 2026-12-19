// Static site generator for NIMONAS LIBRARY.
// Output: dist/ (Cloudflare Pages). Functions in functions/ are served beside it.
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { loadGutenberg, loadGutenbergText, loadWikisourceBn, CATEGORIES, langName, slugify, wsUrl } from './lib/catalog.mjs';
import { T, LANGS, num } from '../src/js/i18n.js';
import { WORLD_CLASSICS, WORLD_CLASSICS_REGIONS, BANGLA_EDITIONS, BANGLA_SHELF } from './lib/world-classics.mjs';
import { FAMOUS_BANGLA } from './lib/famous-bangla.mjs';
import { MODERN_CLASSICS } from './lib/modern-classics.mjs';
import { GREAT_MINDS } from './lib/great-minds.mjs';
import { heldBack, LAST_DEATH_YEAR, noteBanglaFirstYears } from './lib/rights.mjs';
import { ARTICLE_SHELVES, NIMONAS_PATHS, NIMONAS_GUIDES, OFFICIAL_READING } from './lib/articles.mjs';
import { AD_SLOTS, AD_DISCOUNTS } from './lib/ads.mjs';
import { AB_SHELVES, loadAudiobooks, deathYears, clock } from './lib/audiobooks.mjs';
import { blockReason } from './lib/content-policy.mjs';
import { TITLE_ALIASES, BN_TITLE_ALIASES, AUTHOR_ALIASES, slugWords } from './lib/aliases.mjs';
import { SUBCATEGORIES, subcategoriesOf } from './lib/subcategories.mjs';
import { HADITH_COLLECTIONS, TAFSIR_WORKS, MEDIA_SOURCES, OPEN_SOURCES, FREE_SITES, ISLAMIC_APPS } from './lib/directories.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const SITE = process.env.SITE_URL || 'https://nimonaslibrary.com';
const BUILT = new Date().toISOString().slice(0, 10);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const write = (p, content) => {
  const f = path.join(out, p);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, content);
};
const page = (p, html) => write(p.endsWith('/') ? p + 'index.html' : p, html);
const sitemap = [];

// ---------- data ----------
const popularity = JSON.parse(readFileSync(path.join(root, 'data', 'pg_popularity.json'), 'utf8'));
// Content policy (scripts/lib/content-policy.mjs): works that attack Islam or religion, erotica, occult manuals
// and books promoting alcohol are left out of every page, list, search index and data file.
const BLOCKED = [];
const allowed = (b) => { const r = blockReason(b); if (r) BLOCKED.push({ origin: b.origin, id: b.source_id || b.slug, title: b.title, reason: r }); return !r; };
// Copyright in Bangladesh (scripts/lib/rights.mjs): books whose author or translator died after LAST_DEATH_YEAR wait for their year.
const HELD = [];
const free = (b) => { const h = heldBack(b); if (h) HELD.push({ origin: b.origin, id: b.source_id || b.slug, title: b.title, pop: b.pop || 0, lang: (b.languages || [])[0] || '', slug: b.slug, author: ((b.agents || []).find((a) => a.role === 'author') || {}).name || '', ...h }); return !h; };
const pgBooks = loadGutenberg(path.join(root, 'data', 'pg_catalog_extract.csv'), popularity).filter(allowed).filter(free);
const bnAll = loadWikisourceBn(path.join(root, 'data', 'bn_wikisource.json'));
noteBanglaFirstYears(bnAll);
const bnBooks = bnAll.filter(allowed).filter(free);
const heldBn = new Set(HELD.filter((x) => x.origin === 'bnws').map((x) => x.slug));
const bnMeta = JSON.parse(readFileSync(path.join(root, 'data', 'bn_wikisource.json'), 'utf8'));
const books = [...pgBooks, ...bnBooks];
// Full catalogue: every other English text e-book on Project Gutenberg, rendered on demand at /ebook/<id>/
// by functions/ebook/[id].js from small data shards (keeps the site under the host's 20,000-file limit).
const featuredPg = new Set(pgBooks.map((b) => b.source_id));
// Slugs of every featured Gutenberg record before the copyright filter (held-back ones get a redirect, not a 404).
const pgFeaturedSlugs = new Set(loadGutenberg(path.join(root, 'data', 'pg_catalog_extract.csv'), popularity).map((b) => b.slug));
const longTail = loadGutenbergText(gunzipSync(readFileSync(path.join(root, 'data', 'pg_catalog_en.csv.gz'))).toString('utf8'), popularity).filter((b) => !featuredPg.has(b.source_id) && b.title && !/^no title$/i.test(b.title.trim())).filter(allowed).filter(free);
// Books in other languages (French, German, Finnish, Chinese…): same on-demand pages, listed at /languages/.
const otherLang = loadGutenbergText(gunzipSync(readFileSync(path.join(root, 'data', 'pg_catalog_other.csv.gz'))).toString('utf8'), popularity).filter((b) => !featuredPg.has(b.source_id) && b.title && !/^no title$/i.test(b.title.trim())).filter(allowed).filter(free);
longTail.push(...otherLang);
const TOTAL = books.length + longTail.length;
const STATUS_BN = { validated: 'Validated text (proofread twice)', proofread: 'Proofread text', scan: 'Scanned pages (text not yet proofread)' };
// Ranking used for shelves: Project Gutenberg's published 30-day downloads; Bangla editions by Wikisource proofreading status.
const rank = (b) => b.origin === 'pg' ? b.pop : ({ validated: 3, proofread: 2, scan: 1 }[b.status] || 0);
const byRank = (a, b) => rank(b) - rank(a);
const pgById = new Map(pgBooks.map((b) => [b.source_id, b]));
const bySlug = new Map(books.map((b) => [b.slug, b]));
const byId = new Map(books.map((b) => [b.id, b]));
// ---------- free audiobooks (LibriVox, streamed from the Internet Archive), see scripts/lib/audiobooks.mjs ----------
const AUDIO = loadAudiobooks(path.join(root, 'data', 'librivox_audiobooks.json'), deathYears([...pgBooks, ...longTail].flatMap((b) => b.agents)), path.join(root, 'data', 'bangla_audiobooks.json'));
AUDIO.items = AUDIO.items.filter((x) => { const r = blockReason({ origin: 'librivox', title: x.title, agents: [{ name: x.author, sort: x.author.split(' ').reverse().join(', ') }], subjects: x.subjects }); if (r) BLOCKED.push({ origin: 'librivox', id: x.id, title: x.title, reason: r }); return !r; });
const abKey = (title, author) => `${String(title).split(/[:;]|, or\b| or,/i)[0].normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\((.*?)\)/g, '').replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, ' ').trim()}|${String(author).normalize('NFKD').toLowerCase().replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).pop()}`;
// Each audiobook links to the matching featured e-book (same title and author surname), and back.
const audioForBook = new Map(), bookForAudio = new Map();
{
  const pgByKey = new Map();
  for (const b of [...pgBooks].sort(byRank)) { const a = b.agents.find((x) => x.role === 'author'); if (!a) continue; const k = abKey(b.title, a.name); if (!pgByKey.has(k)) pgByKey.set(k, b); }
  // Same work, author spelt differently in the two catalogues.
  const MANUAL = { tao_teh_king_librivox: 216, art_of_war_librivox: 132 };
  for (const x of AUDIO.items) {
    const b = MANUAL[x.id] ? pgById.get(MANUAL[x.id]) : pgByKey.get(abKey(x.title.replace(/\s*\((version|v\.)\s*\d+\)/i, ''), x.author));
    if (!b) continue;
    bookForAudio.set(x.id, b);
    if (!audioForBook.has(b.id)) audioForBook.set(b.id, x);
  }
}
const linkStatusFile = path.join(root, 'data', 'link-status.json');
const linkStatus = existsSync(linkStatusFile) ? JSON.parse(readFileSync(linkStatusFile, 'utf8')) : { checked_at: null, results: {} };
const Q = (f) => JSON.parse(readFileSync(path.join(root, 'data', 'quran', f), 'utf8'));
const hafs = Q('qpc-hafs.json');
const chapters = Q('chapters.json');
const bn = Q('bengali_zakaria.json');
const en = Q('english_saheeh.json');
const searchAr = Q('tanzil-simple-clean.json');
const everyayah = Q('everyayah.json');
const qsources = Q('sources.json');
const srcOf = (f) => qsources.files.find((x) => x.local_file === f);
const BASMALA = srcOf('qpc-hafs.json').source_metadata.bismillah.trim();

const QURAN_SOURCES = {
  arabic: {
    title: 'Mushaf al-Madinah, Hafs ʿan ʿAsim (text edition)',
    publisher: 'King Fahd Glorious Quran Printing Complex (KFGQPC)',
    via: `Quranpedia.net data dump ${srcOf('qpc-hafs.json').source_metadata.dump_version}`,
    url: 'https://api.quranpedia.net/dumps/LICENSE.md',
    note: 'Text edition: line and page breaks of the printed mushaf are not reproduced.',
    crosscheck: 'Cross-checked letter by letter against the Tanzil Uthmani text (tanzil.net, CC BY 3.0).',
  },
  bn: {
    title: srcOf('bengali_zakaria.json').source_metadata.title,
    translator: 'Dr. Abu Bakr Muhammad Zakaria',
    version: srcOf('bengali_zakaria.json').source_metadata.version,
    publisher: 'QuranEnc.com (The Noble Quran Encyclopedia)',
    url: srcOf('bengali_zakaria.json').source_metadata.browse_url,
  },
  en: {
    title: srcOf('english_saheeh.json').source_metadata.title,
    translator: 'Saheeh International',
    version: srcOf('english_saheeh.json').source_metadata.version,
    publisher: 'QuranEnc.com (The Noble Quran Encyclopedia)',
    url: srcOf('english_saheeh.json').source_metadata.browse_url,
  },
  dataset: { name: 'quran-json', url: qsources.upstream, commit: qsources.upstream_commit },
};

// Reciters offered (subset of the EveryAyah list, Hafs, per-ayah MP3). Linked, not hosted.
const RECITERS = ['Alafasy_128kbps', 'Abdul_Basit_Murattal_192kbps', 'Husary_128kbps', 'Minshawy_Murattal_128kbps', 'Abdurrahmaan_As-Sudais_192kbps', 'Saood_ash-Shuraym_128kbps']
  .map((id) => everyayah.recitations.find((r) => r.id === id))
  .filter(Boolean)
  .map((r) => ({ id: r.id, name: r.name, kbps: r.bitrate_kbps }));

const authors = new Map();
for (const b of books) for (const a of b.agents) {
  if (!authors.has(a.slug)) authors.set(a.slug, { ...a, works: [] });
  if (a.ws) authors.get(a.slug).ws = true;
  if (a.oldSlug) authors.get(a.slug).oldSlug = a.oldSlug;
  authors.get(a.slug).works.push({ id: b.id, role: a.role });
}
// People with 2+ records get their own page; the rest link to a search for their name (keeps the site under the host's file limit).
const authorHref = (a) => (authors.get(a.slug)?.works.length || 0) >= 2 ? `/author/${a.slug}/` : `/search/?q=${encodeURIComponent(a.name)}`;
const byCat = new Map(CATEGORIES.map((c) => [c.slug, []]));
for (const b of books) for (const c of b.categories) byCat.get(c)?.push(b);
for (const list of byCat.values()) list.sort(byRank);
const bySubject = new Map();
for (const b of books) for (const s of b.subjects) { if (!bySubject.has(s)) bySubject.set(s, []); bySubject.get(s).push(b); }
for (const list of bySubject.values()) list.sort(byRank);

const quranCount = 114;
byCat.get('quran-islamic').quran = true;

// ---------- layout ----------
// Versioned directory so module imports resolve to one URL per build (no duplicate module instances).
const BUILD_ID = Date.now().toString(36);
// Images are cached for a year, so their URLs carry a hash of the image files.
const IMGV = createHash('sha1').update(['favicon.svg', 'og.png', 'icon-192.png', 'icon-512.png'].map((f) => readFileSync(path.join(root, 'src', 'img', f))).reduce((a, b) => Buffer.concat([a, b]))).digest('hex').slice(0, 8);
const asset = (p) => `/assets/${BUILD_ID}/${p}`;
const extLink = (u, label) => `<a href="${esc(u)}" rel="noopener external" target="_blank">${esc(label)} ↗</a>`;
// ---------- advertising spaces (see scripts/lib/ads.mjs) ----------
const adLive = (slot) => { const a = AD_SLOTS[slot]?.ad; return a && (!a.until || a.until >= BUILT) ? a : null; };
// Halal-only policy (see /advertise/#halal): every booked ad must be confirmed halal and approved by a named reviewer.
for (const [k, v] of Object.entries(AD_SLOTS)) {
  const a = v.ad; if (!a) continue;
  if (a.halal !== true || !a.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(a.approvedOn || '')) throw new Error(`Ad in slot "${k}" is not approved under the halal advertising policy: set halal: true, approvedBy and approvedOn (YYYY-MM-DD) in scripts/lib/ads.mjs after checking the banner and its link.`);
}
for (const [k, v] of Object.entries(AD_SLOTS)) if (v.ad && !adLive(k)) console.warn(`Ad in slot "${k}" ended on ${v.ad.until}; showing the "Advertise here" panel instead.`);
function adSlot(slot) {
  const S = AD_SLOTS[slot]; if (!S) throw new Error('Unknown ad slot ' + slot);
  const [w, h] = S.size, [mw, mh] = S.mobile || [0, 0];
  const style = `--w:${w};--h:${h}${S.mobile ? `;--mw:${mw};--mh:${mh}` : ''}`;
  const cls = `ad ad-${slot}${S.mobile ? '' : ' ad-wide-only'}`;
  const a = adLive(slot);
  if (a) return `<aside class="${cls}" style="${style}" aria-label="Advertisement (${slot})"><span class="ad-lbl">Advertisement · বিজ্ঞাপন</span><a href="${esc(a.href)}" rel="sponsored noopener" target="_blank"><picture>${a.imgMobile ? `<source media="(max-width: 600px)" srcset="/assets/img/ads/${esc(a.imgMobile)}">` : ''}<img src="/assets/img/ads/${esc(a.img)}" width="${w}" height="${h}" alt="${esc(a.alt || a.advertiser)}" loading="lazy" decoding="async"></picture></a></aside>`;
  return `<aside class="${cls} ad-empty" style="${style}" aria-label="Advertising space (${slot})"><a href="/advertise/#${slot}"><span class="ad-lbl">Advertisement · বিজ্ঞাপন</span><b>Your ad here</b> <span lang="bn">এখানে আপনার বিজ্ঞাপন</span><small>${w} × ${h}${S.mobile ? ` · mobile ${mw} × ${mh}` : ''} · Advertise on NIMONAS LIBRARY →</small></a></aside>`;
}
function layout({ lang = 'en', title, desc, pathname, alternates, body, noindex = false, jsonld = [], scripts = [], bodyClass = '' }) {
  const t = T[lang], L = LANGS[lang];
  const canonical = SITE + pathname;
  // Pages with a lot of Bangla text preload the Bangla font, so text does not jump when it arrives.
  const bnHeavy = lang === 'bn' || (String(body).match(/[\u0980-\u09FF]/g) || []).length > 300;
  const fontPreload = bnHeavy ? '\n<link rel="preload" href="/assets/fonts/noto-sans-bengali-bengali-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="/assets/fonts/noto-sans-bengali-bengali-600-normal.woff2" as="font" type="font/woff2" crossorigin>' : '';
  const alt = alternates || { [lang]: pathname };
  const p = L.prefix;
  const langLinks = Object.keys(LANGS).map((l) => {
    const href = alt[l] || (LANGS[l].prefix || '') + '/';
    return `<option value="${href}"${l === lang ? ' selected' : ''} lang="${l}">${LANGS[l].name}</option>`;
  }).join('');
  if (!noindex) sitemap.push({ loc: canonical, alternates: alt });
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
<script src="/host-redirect.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/literata-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>${fontPreload}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
${Object.entries(alt).map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${h}">`).join('\n')}
${alt.en ? `<link rel="alternate" hreflang="x-default" href="${SITE}${alt.en}">` : ''}
${noindex ? '<meta name="robots" content="noindex, follow">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="NIMONAS LIBRARY">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/img/og.png?v=${IMGV}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#173d31">
<link rel="icon" href="/assets/img/favicon.svg?v=${IMGV}" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icon-192.png?v=${IMGV}">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="${asset('css/site.css')}">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${bodyClass}" data-lang="${lang}">
<a class="skip" href="#main">${t.skip}</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="logo" href="${p}/" aria-label="${esc(t.brand)}">
      <svg class="logo-mark" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><defs><linearGradient id="hlg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22543f"/><stop offset="1" stop-color="#11322a"/></linearGradient><radialGradient id="hlgh"><stop offset="0" stop-color="#f3d58a" stop-opacity=".75"/><stop offset="1" stop-color="#f3d58a" stop-opacity="0"/></radialGradient></defs><rect width="40" height="40" rx="10" fill="url(#hlg)"/><rect x=".6" y=".6" width="38.8" height="38.8" rx="9.4" fill="none" stroke="#e0bd6e" stroke-opacity=".38" stroke-width=".8"/><g transform="translate(0 1.5)"><circle class="halo" cx="20" cy="8" r="5.6" fill="url(#hlgh)"/><path class="flame" d="M20 4.4c1.9 2.2 2.4 3.9 0 6.1c-2.4-2.2-1.9-3.9 0-6.1z" fill="#f0cf7a"/><path d="M7 11.5c5-1.4 9.4-.9 13 1.8c3.6-2.7 8-3.2 13-1.8v15c-5-1.4-9.4-.9-13 1.8c-3.6-2.7-8-3.2-13-1.8z" fill="none" stroke="#f6efdc" stroke-width="2" stroke-linejoin="round"/><path d="M20 13.3v15" stroke="#f6efdc" stroke-width="1.8"/><path class="pg pg1" d="M20 13.3c3.4-2.5 7.6-3 12.2-1.7v14.2c-4.6-1.3-8.8-.8-12.2 1.7z" fill="#f6efdc" fill-opacity=".16" stroke="#f6efdc" stroke-width="1.1" stroke-linejoin="round"/><path class="pg pg2" d="M20 13.3c3.4-2.5 7.6-3 12.2-1.7v14.2c-4.6-1.3-8.8-.8-12.2 1.7z" fill="#f6efdc" fill-opacity=".16" stroke="#f6efdc" stroke-width="1.1" stroke-linejoin="round"/><path class="pg pg3" d="M20 13.3c3.4-2.5 7.6-3 12.2-1.7v14.2c-4.6-1.3-8.8-.8-12.2 1.7z" fill="#f6efdc" fill-opacity=".16" stroke="#f6efdc" stroke-width="1.1" stroke-linejoin="round"/></g></svg>

      <span><b>NIMONAS</b><small>${lang === 'en' ? 'LIBRARY' : lang === 'bn' ? 'লাইব্রেরি' : 'مكتبة'}</small></span>
    </a>
    <nav class="main-nav" aria-label="Main">
      <a href="${p}/quran/">${t.navQuran}</a>
      <a href="/audiobooks/" class="nav-listen">🎧 ${lang === 'bn' ? 'অডিওবুক' : lang === 'ar' ? 'كتب صوتية' : 'Audiobooks'}</a>
      <a href="/categories/">${t.navCategories}</a>
      <a href="/browse/">${t.navBrowse}</a>
      <a href="/journeys/">${t.navJourneys}</a>
      <a href="/explorer/">${t.navExplorer}</a>
      <a href="/free-books-online/">${t.navFree}</a>
      <a href="/articles/">${lang === 'bn' ? 'প্রবন্ধ' : lang === 'ar' ? 'مقالات' : 'Articles'}</a>
      <a href="/app/" class="nav-app">📱 ${lang === 'bn' ? 'অ্যাপ নিন' : lang === 'ar' ? 'التطبيق' : 'Get the app'}</a>
    </nav>
    <form class="header-search" action="/search/" role="search" aria-label="${t.search} (header)">
      <label class="sr" for="hq">${t.search}</label>
      <input id="hq" name="q" type="search" placeholder="${esc(t.search)}…" autocomplete="off" data-suggest>
    </form>
    <div class="header-tools">
      <label class="sr" for="langsel">${t.language}</label>
      <select id="langsel" class="lang-select" data-lang-select>${langLinks}</select>
      <a class="btn-ghost" href="/library/">${t.navMyLibrary}</a>
      <a class="btn-gold" href="/account/" data-account-link>${t.navSignIn}</a>
      <button class="menu-btn" aria-label="Menu" aria-expanded="false" data-menu>☰</button>
    </div>
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-brand">NIMONAS LIBRARY <span class="footer-slogan">READ</span></p>
      <p class="footer-iqra"><span lang="ar" dir="rtl">ٱقْرَأْ</span> ${lang === 'bn' ? 'পড়ো, তোমার প্রতিপালকের নামে, যিনি সৃষ্টি করেছেন। <span class="muted">(সূরা আল-আলাক ৯৬:১)</span>' : lang === 'ar' ? '<span lang="ar" dir="rtl">بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ</span> <span class="muted">(العلق ٩٦:١)</span>' : '“Read, in the name of your Lord who created.” <span class="muted">Al-Alaq 96:1, the first word revealed.</span>'}</p>
      <p>${t.footerMission}</p>
      <p class="muted">${t.footerPromise}</p>
    </div>
    <div>
      <a href="${p}/quran/">${t.navQuran}</a><br>
      <a href="/categories/">${t.navCategories}</a><br>
      <a href="/free-books-online/">${t.navFree}</a><br>
      <a href="/magazines/" lang="bn">পত্রপত্রিকা</a><br>
      <a href="/world-classics/">50 World Classics</a><br>
      <a href="/modern-classics/">Modern Classics, now free</a><br>
      <a href="/masters/">Rumi, Ghazali, Hafiz &amp; Muslim masters</a><br>
      <a href="/world-literature/">World literature: Tolstoy, Dostoevsky, Hugo</a><br>
      <a href="/nobel-laureates/">Nobel Prize writers</a><br>
      <a href="/mind-and-self/">Mind &amp; Self</a><br>
      <a href="/great-ideas/">Great Ideas: philosophy, science, economics</a><br>
      <a href="/languages/">Books in other languages</a><br>
      <a href="/about/rights/">Copyright &amp; rights</a><br>
      <a href="/famous-bangla-books/" lang="bn">বিখ্যাত বাংলা বই</a><br>
      <a href="/articles/">Articles &amp; Essays · <span lang="bn">প্রবন্ধ</span></a><br>
      <a href="/audiobooks/">🎧 Free Audiobooks · <span lang="bn">অডিওবুক</span></a><br>
      <a href="/journeys/">${t.navJourneys}</a><br>
      <a href="/about/">${t.navAbout}</a>
    </div>
    <div>
      <a href="/about/sources/">Sources &amp; licences</a><br>
      <a href="/about/content-policy/">Content policy · <span lang="bn">বিষয়বস্তুর নীতি</span></a><br>
      <a href="/about/report/">${t.reportIssue}</a><br>
      <a href="/app/">📱 Get the app · অ্যাপ নিন</a><br>
      <a href="/advertise/">Advertise · বিজ্ঞাপন</a><br>
      <a href="/about/privacy/">Privacy</a>
    </div>
    <div class="a11y-tools">
      <button type="button" data-toggle="dark">${t.darkMode}</button>
      <button type="button" data-toggle="contrast">${t.highContrast}</button>
      <button type="button" data-toggle="lowbw">${t.lowBandwidth}</button>
    </div>
  </div>
  <div class="wrap muted small">Catalogue built ${BUILT}. Free and legal access only: downloads are offered only where the licence or public-domain status allows it.</div>
</footer>
<nav class="tabbar" aria-label="${lang === 'bn' ? 'দ্রুত যান' : lang === 'ar' ? 'تنقل سريع' : 'Quick navigation'}">
  <a href="${p}/" data-tab="home"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/></svg></span>${lang === 'bn' ? 'হোম' : lang === 'ar' ? 'الرئيسية' : 'Home'}</a>
  <a href="/search/" data-tab="search"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg></span>${lang === 'bn' ? 'খুঁজুন' : lang === 'ar' ? 'بحث' : 'Search'}</a>
  <a href="/categories/" data-tab="categories"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></span>${lang === 'bn' ? 'বিভাগ' : lang === 'ar' ? 'الأقسام' : 'Categories'}</a>
  <a href="/audiobooks/" data-tab="audiobooks"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/></svg></span>${lang === 'bn' ? 'অডিও' : lang === 'ar' ? 'صوتيات' : 'Listen'}</a>
  <a href="/library/" data-tab="library"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg></span>${lang === 'bn' ? 'আমার' : lang === 'ar' ? 'مكتبتي' : 'My Library'}</a>
</nav>
<button type="button" class="to-top" data-to-top aria-label="${lang === 'bn' ? 'উপরে যান' : lang === 'ar' ? 'إلى الأعلى' : 'Back to top'}" hidden>↑</button>
<script type="module" src="${asset('js/app.js')}"></script>
${scripts.map((s) => `<script type="module" src="${asset('js/' + s)}"></script>`).join('\n')}
</body>
</html>`;
}

const cover = (b, size = '') => {
  const a = b.agents.find((x) => x.role === 'author') || b.agents[0];
  const bn = b.languages.includes('bn') ? ' lang="bn"' : '';
  return `<div class="cover ${size}${bn ? ' cover-bn' : ''}" style="--h:${b.hue}" aria-hidden="true">${b.cover ? `<img alt="" ${size === 'lg' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-cover src="${b.cover}">` : ''}<span class="cover-t"${bn}>${esc(b.title.split(':')[0].slice(0, 60))}</span><span class="cover-a"${bn}>${esc(a ? a.name : '')}</span></div>`;
};
const bookCard = (b) => {
  const a = b.agents.filter((x) => x.role === 'author').map((x) => x.name).join(', ') || 'Anonymous';
  const bn = b.languages.includes('bn') ? ' lang="bn"' : '';
  const ab = audioForBook.get(b.id);
  return `<a class="book-card${ab ? ' has-audio' : ''}" href="/book/${b.slug}/">${ab ? '<span class="bc-audio" title="Free audiobook too">🎧</span>' : ''}${cover(b)}<span class="bc-title"${bn}>${esc(b.title.split(':')[0])}</span><span class="bc-author"${bn}>${esc(a)}</span></a>`;
};
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, h], i) => `<li>${h && i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;
const crumbLD = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: h ? SITE + h : undefined })) });

// ---------- editorial collections (only titles present in the catalogue) ----------
const pick = (ids) => ids.map((i) => pgById.get(i)).filter(Boolean);
const top = (list, n) => [...list].sort(byRank).slice(0, n);
const BENGAL_RX = /Bengal|Bangla|Tagore/i;
const bnText = bnBooks.filter((b) => b.work && b.status !== 'scan');
// Writers with more editions on Bangla Wikisource first (a measured count, not an opinion).
const bnEditions = new Map();
for (const b of bnBooks) for (const a of b.agents) if (a.role === 'author') bnEditions.set(a.slug, (bnEditions.get(a.slug) || 0) + 1);
// At most `per` titles per lead author, keeping the given order.
const diverse = (list, per, n) => { const c = new Map(); return list.filter((b) => { const k = b.agents[0]?.slug || ''; c.set(k, (c.get(k) || 0) + 1); return c.get(k) <= per; }).slice(0, n); };
const bnAuthorSize = (b) => Math.max(0, ...b.agents.filter((a) => a.role === 'author').map((a) => bnEditions.get(a.slug) || 0));
const COLLECTIONS = [
  { slug: 'most-read-on-project-gutenberg', title: 'Most Read on Project Gutenberg', blurb: `The most downloaded English e-books on Project Gutenberg in the last 30 days (figures published by Project Gutenberg, ${popularity.fetched}).`, note: 'Ranked by Project Gutenberg\'s own published download counts. Every item is public domain in the USA.', items: top(pgBooks.filter((b) => b.languages.includes('en')), 60) },
  { slug: 'bangla-classics', title: 'Bangla Classics: Proofread Texts', title_bn: 'বাংলা ক্লাসিক: প্রুফ-সংশোধিত পাঠ', blurb: 'Public-domain Bangla books typed up and proofread by Bangla Wikisource volunteers from scans of the original printed editions.', note: 'Only public-domain editions whose full text is proofread or validated on Bangla Wikisource; writers with the most editions on Wikisource first, up to six titles per writer.', items: diverse(bnText.filter((b) => b.rights.status === 'public_domain').sort((a, b) => bnAuthorSize(b) - bnAuthorSize(a) || rank(b) - rank(a) || (a.year || '9999').localeCompare(b.year || '9999')), 6, 150) },
  { slug: 'translated-into-bangla', title: 'Translated into Bangla', title_bn: 'বাংলায় অনূদিত', blurb: 'Translations into Bangla listed on Bangla Wikisource, each credited to its translator.', note: 'Editions in which Wikisource records a translator.', items: bnBooks.filter((b) => b.agents.some((a) => a.role === 'translator')).sort(byRank) },
  { slug: 'bengal-and-bangla-literature-in-english', title: 'Bengal & Bangla Literature in English', blurb: 'Tagore and other Bangla writers in English translation, and books about Bengal, from Project Gutenberg.', note: 'Project Gutenberg records whose subjects or bookshelves mention Bengal, Bangla or Tagore.', items: pgBooks.filter((b) => BENGAL_RX.test(b.subjects.join(' ') + ' ' + b.shelves.join(' ') + ' ' + b.agents.map((a) => a.name).join(' '))).sort(byRank) },
  { slug: 'books-that-changed-history', title: 'Books That Changed History', blurb: 'Works that reshaped politics, science and how people think.', items: pick([1, 1228, 61, 147, 1232, 132, 815, 1080, 30]) },
  { slug: 'greatest-works-of-literature', title: 'The Greatest Works of Literature', blurb: 'Novels, plays and poems read across generations and languages.', items: pick([100, 996, 1184, 135, 98, 768, 219, 33, 74, 76, 345, 84, 246]) },
  { slug: 'best-books-for-children', title: 'Best Books for Children', blurb: 'Stories that have delighted young readers for over a century.', items: pick([11, 16, 55, 120, 236, 57, 128, 46]) },
  { slug: 'foundations-of-science', title: 'Foundations of Science', blurb: 'Primary texts of natural science and mathematics.', items: books.filter((b) => b.categories.includes('science-technology') || b.categories.includes('mathematics-statistics')).slice(0, 24) },
  { slug: 'great-philosophical-works', title: 'Great Philosophical Works', blurb: 'Ethics, politics and the examined life.', items: books.filter((b) => b.shelves.includes('Philosophy & Ethics')).slice(0, 24) },
  { slug: 'science-fiction-pioneers', title: 'Pioneers of Science Fiction', blurb: 'Where time machines, alien invasions and modern science fiction began.', items: books.filter((b) => b.shelves.includes('Science-Fiction & Fantasy')).slice(0, 24) },
];

// ---------- client data ----------
// Extra search words: other titles (Tao Te Ching for "Tao Teh King"), Bangla titles and writers in English letters.
const searchExtra = (b) => {
  const out = [];
  for (const [rx, words] of TITLE_ALIASES) if (rx.test(b.title)) out.push(words);
  if (b.origin === 'bnws') {
    out.push(slugWords(b.slug));
    for (const [rx, words] of BN_TITLE_ALIASES) if (rx.test(b.title)) out.push(words);
    for (const a of b.agents) { out.push(String(a.slug || '').replace(/^bn-/, '').replace(/-/g, ' ')); for (const [rx, words] of AUTHOR_ALIASES) if (rx.test(a.name)) out.push(words); }
  }
  return [...new Set(out.join(' ').split(/\s+/).filter(Boolean))].join(' ');
};
const compact = books.map((b) => ({
  i: b.id, s: b.slug, t: b.title, a: b.agents.map((x) => [x.name, x.role === 'author' ? 0 : 1]),
  l: b.languages, c: b.categories, k: b.subjects.slice(0, 4), y: b.issued ? b.issued.slice(0, 4) : '',
  f: b.formats.filter((f) => f.download).map((f) => f.format), ty: b.type,
  o: b.origin, p: rank(b), h: b.hue, cv: b.cover ? b.source_id : 0, rt: b.rights.status, ...(searchExtra(b) ? { x: searchExtra(b) } : {}),
}));
write('data/catalog.json', JSON.stringify(compact));
write('data/blocked-pg.json', JSON.stringify([...new Set([...BLOCKED, ...HELD].filter((x) => x.origin === 'pg').map((x) => Number(x.id)))].sort((a, b) => a - b)));
console.log(`Copyright: ${HELD.filter((x) => x.freeFrom).length} records wait for their year (author or translator died after ${LAST_DEATH_YEAR}); ${HELD.filter((x) => x.unverified).length} Bangla records wait until a writer's dates are confirmed.`);
console.log(`Content policy: left out ${BLOCKED.length} records (${BLOCKED.filter((x) => x.origin === 'pg').length} Gutenberg, ${BLOCKED.filter((x) => x.origin === 'bnws').length} Bangla, ${BLOCKED.filter((x) => x.origin === 'librivox').length} audiobooks).`);
write('data/categories.json', JSON.stringify(CATEGORIES.map((c) => ({ ...c, count: (byCat.get(c.slug) || []).length, subs: (SUBCATEGORIES[c.slug] || []).map((x) => ({ key: x.key, en: x.en, bn: x.bn, n: (byCat.get(c.slug) || []).filter((b) => subcategoriesOf(b, c.slug).includes(x.key)).length })).filter((x) => x.n) }))));
const surahIndex = chapters.chapters.map((c) => ({ n: c.id, ar: c.name, tr: c.transliteration, en: c.translation, v: c.total_verses, type: c.type }));
write('data/surahs.json', JSON.stringify(surahIndex));
write('data/reciters.json', JSON.stringify(RECITERS));

// ---------- Quran ----------
const juzStarts = chapters.indexes.juzs;
const juzOf = (s, a) => { let j = 1; for (const z of juzStarts) if (s > z.sura || (s === z.sura && a >= z.aya)) j = z.index; return j; };
const BN_SURAH_NAMES = null; // Bengali surah names are shown as transliteration + Arabic; no unverified renderings.

for (let s = 1; s <= 114; s++) {
  const ayahs = hafs[s].map((a, i) => ({
    n: i + 1,
    ar: a.text,
    bn: bn[s][i].text, bnn: bn[s][i].footnotes || '',
    en: en[s][i].text, enn: en[s][i].footnotes || '',
    juz: juzOf(s, i + 1),
  }));
  write(`data/quran/${s}.json`, JSON.stringify({ surah: s, ayahs }));
}
write('data/quran/search.json', JSON.stringify(Object.fromEntries(Object.entries(searchAr).map(([k, v]) => [k, v.map((a) => a.text)]))));
write('data/quran/sources.json', JSON.stringify(QURAN_SOURCES));

const quranAttribution = (lang) => `
<section class="attribution" id="sources">
  <h2>${T[lang].sourceAttribution}</h2>
  <p class="notice">${T[lang].translationNotice}</p>
  <dl>
    <dt>Arabic text</dt><dd>${esc(QURAN_SOURCES.arabic.title)}, ${esc(QURAN_SOURCES.arabic.publisher)}. Obtained via ${esc(QURAN_SOURCES.arabic.via)} (<a href="${QURAN_SOURCES.arabic.url}" rel="noopener">licence</a>). ${esc(QURAN_SOURCES.arabic.note)} ${esc(QURAN_SOURCES.arabic.crosscheck)}</dd>
    <dt>বাংলা অনুবাদ (Bengali)</dt><dd>${esc(QURAN_SOURCES.bn.title)}: ${esc(QURAN_SOURCES.bn.translator)}, version ${esc(QURAN_SOURCES.bn.version)}, published by ${esc(QURAN_SOURCES.bn.publisher)} (<a href="${QURAN_SOURCES.bn.url}" rel="noopener">source</a>). Reproduced verbatim.</dd>
    <dt>English translation</dt><dd>${esc(QURAN_SOURCES.en.title)}: ${esc(QURAN_SOURCES.en.translator)}, version ${esc(QURAN_SOURCES.en.version)}, published by ${esc(QURAN_SOURCES.en.publisher)} (<a href="${QURAN_SOURCES.en.url}" rel="noopener">source</a>). Reproduced verbatim.</dd>
    <dt>Recitation audio</dt><dd>Streamed from EveryAyah.com, which hosts the files; NIMONAS does not host or redistribute recitation audio.</dd>
    <dt>Dataset</dt><dd>Assembled from the <a href="${QURAN_SOURCES.dataset.url}" rel="noopener">quran-json</a> dataset (CC BY-SA 4.0), commit <code>${QURAN_SOURCES.dataset.commit.slice(0, 12)}</code>, with every file verified against its published SHA-256 checksum at build time.</dd>
  </dl>
</section>`;

for (const lang of ['en', 'bn', 'ar']) {
  const t = T[lang], p = LANGS[lang].prefix;
  const alts = { en: '/quran/', bn: '/bn/quran/', ar: '/ar/quran/' };
  const list = surahIndex.map((c) => `<li><a href="${p}/quran/${c.n}/" class="surah-link"><span class="sn">${num(c.n, lang)}</span><span class="st"><b>${esc(c.tr)}</b><small>${lang === 'en' ? esc(c.en) : ''} ${num(c.v, lang)} ${t.ayahs} · ${c.type === 'meccan' ? t.meccan : t.medinan}</small></span><span class="sa" lang="ar" dir="rtl">${esc(c.ar)}</span></a></li>`).join('');
  const juzList = juzStarts.map((z) => `<li><a href="${p}/quran/${z.sura}/#a${z.aya}"><b>${t.juz} ${num(z.index, lang)}</b><small>${esc(surahIndex[z.sura - 1].tr)} ${num(z.sura, lang)}:${num(z.aya, lang)}</small></a></li>`).join('');
  page(`${p}/quran/`, layout({
    lang, pathname: `${p}/quran/`, alternates: alts, bodyClass: 'islamic',
    title: `${t.navQuran} | ${t.brand}`,
    desc: lang === 'bn' ? 'সম্পূর্ণ কুরআন: ১১৪টি সূরা, আরবি উসমানি লিপি, বাংলা ও ইংরেজি অনুবাদ, তিলাওয়াত ও তাফসির। নিবন্ধন ছাড়াই পড়ুন।' : lang === 'ar' ? 'القرآن الكريم كاملًا: ١١٤ سورة بالرسم العثماني مع ترجمات معانيه والتلاوات والتفسير.' : 'Read the complete Quran: all 114 surahs in the Uthmani script with verified Bengali and English translations, recitations and tafsir. No account needed.',
    jsonld: [crumbLD([[t.brand, p + '/'], [t.navQuran, null]])],
    scripts: ['quran-index.js'],
    body: `
<section class="islamic-hero">
  <div class="wrap">
    ${crumbs([[t.brand, p + '/'], [t.navQuran, null]])}
    <p class="basmala" lang="ar" dir="rtl">${esc(BASMALA)}</p>
    <h1>${t.navQuran}</h1>
    <p class="lead">${lang === 'bn' ? 'অ্যাকাউন্ট ছাড়াই এখনই পড়া শুরু করুন। প্রতিটি অনুবাদ অনুবাদক ও উৎসসহ চিহ্নিত।' : lang === 'ar' ? 'ابدأ القراءة فورًا دون حساب. كل ترجمة منسوبة إلى مترجمها ومصدرها.' : 'Begin reading immediately, no account needed. Every translation is identified by translator and source.'}</p>
    <div class="continue" data-continue hidden></div>
    <form class="quran-jump" data-quran-jump>
      <label>${t.surah} <select name="s">${surahIndex.map((c) => `<option value="${c.n}">${num(c.n, lang)}. ${esc(c.tr)}</option>`).join('')}</select></label>
      <label>${t.ayah} <input name="a" type="number" min="1" value="1" inputmode="numeric"></label>
      <button class="btn-gold">${t.goToAyah}</button>
    </form>
  </div>
</section>
<div class="wrap islamic-hub">
  <nav class="hub-tabs" aria-label="${t.navQuran}">
    <a href="${p}/quran/" aria-current="page">${t.surahs}</a>
    <a href="/islamic/tafsir/">${t.tafsir}</a>
    <a href="/islamic/hadith/">${t.hadith}</a>
    <a href="/islamic/books/">${t.islamicBooks}</a>
    <a href="/islamic/media/">${t.audioVideo}</a>
  </nav>
  <form class="quran-search" action="${p}/quran/search/" data-quran-search>
    <label class="sr" for="qs">Search the Quran</label>
    <input id="qs" name="q" type="search" placeholder="${lang === 'bn' ? 'আরবি, বাংলা বা ইংরেজিতে কুরআনে খুঁজুন' : lang === 'ar' ? 'ابحث في القرآن' : 'Search the Quran in Arabic, Bengali or English'}">
    <button class="btn-gold">${t.search}</button>
  </form>
  <h2>${t.surahs}</h2>
  <ol class="surah-list">${list}</ol>
  <h2>${t.juz}</h2>
  <ol class="juz-list">${juzList}</ol>
  <section class="islamic-apps">
    <h2>${lang === 'bn' ? 'ফ্রি ইসলামিক অ্যাপ' : lang === 'ar' ? 'تطبيقات إسلامية مجانية' : 'Free Islamic apps'}</h2>
    <p class="muted">${lang === 'bn' ? 'ফোনে কুরআন ও হাদিস পড়ার জন্য। এগুলো অন্য প্রতিষ্ঠানের অ্যাপ; আমরা শুধু লিংক দিই।' : lang === 'ar' ? 'لقراءة القرآن والحديث على الهاتف. تطبيقات من جهات أخرى نضع روابطها فقط.' : 'For reading the Quran and hadith on your phone. These apps are made by another organisation; we only link to them.'}</p>
    <div class="dir-grid">${ISLAMIC_APPS.map((a) => `<article class="dir-card"><h3>${esc(a.name)}</h3><p class="muted small">${esc(a.by)}</p><p${lang === 'bn' ? ' lang="bn"' : ''}>${esc(lang === 'bn' ? a.about_bn : a.about)}</p><p class="chips">${extLink(a.android, 'Android')} ${extLink(a.ios, 'iPhone / iPad')} ${extLink(a.url, lang === 'bn' ? 'ওয়েবসাইট' : 'Website')}</p></article>`).join('')}</div>
  </section>
  ${quranAttribution(lang)}
</div>`,
  }));

  // search page (noindex)
  page(`${p}/quran/search/`, layout({
    lang, pathname: `${p}/quran/search/`, noindex: true, bodyClass: 'islamic',
    title: `Search the Quran | ${t.brand}`, desc: 'Search the Quran text and translations.',
    scripts: ['quran-search.js'],
    body: `<div class="wrap narrow">${crumbs([[t.brand, p + '/'], [t.navQuran, p + '/quran/'], [t.search, null]])}<h1>${t.search}</h1>
<form class="quran-search" data-quran-search-page><input name="q" type="search" aria-label="${t.search}"><button class="btn-gold">${t.search}</button></form>
<p class="muted small">Arabic search ignores vowel marks. It matches against the Tanzil “simple-clean” edition (no vowel marks), and Arabic previews show that edition; each result opens the full KFGQPC text. You can also type a reference such as 2:255.</p>
<div data-results aria-live="polite"></div></div>`,
  }));

  for (const c of surahIndex) {
    const s = c.n;
    const primary = lang === 'ar' ? null : lang; // translation shown in the static HTML
    const ayahHtml = hafs[s].map((a, i) => {
      const n = i + 1;
      const tr = primary === 'bn' ? bn[s][i].text : primary === 'en' ? en[s][i].text : '';
      return `<article class="ayah" id="a${n}" data-ayah="${n}">
<div class="ayah-tools"><span class="ayah-num">${num(s, lang)}:${num(n, lang)}</span><button type="button" class="icon-btn" data-play="${n}" aria-label="${t.listen} ${n}" hidden>▶</button><button type="button" class="icon-btn" data-bm="${n}" aria-label="${t.bookmark} ${n}">☆</button><a class="icon-btn" href="https://quran.com/${s}:${n}/tafsirs" rel="noopener external" target="_blank" title="${t.tafsir} (quran.com, ${t.externalSource})">${t.tafsir} ↗</a></div>
<p class="ar" lang="ar" dir="rtl">${esc(a.text)} <span class="end">﴿${num(n, 'ar')}﴾</span></p>
<p class="tr" lang="${primary || 'en'}" dir="ltr" data-tr${primary ? '' : ' hidden'}>${esc(tr)}</p>
</article>`;
    }).join('\n');
    const showBasmala = s !== 1 && s !== 9;
    const pathname = `${p}/quran/${s}/`;
    page(pathname, layout({
      lang, pathname, bodyClass: 'islamic quran-reader',
      alternates: { en: `/quran/${s}/`, bn: `/bn/quran/${s}/`, ar: `/ar/quran/${s}/` },
      title: `${lang === 'ar' ? 'سورة ' + c.ar : `Surah ${c.tr} (${c.ar})`} | ${lang === 'bn' ? 'বাংলা অনুবাদসহ' : lang === 'ar' ? 'القرآن الكريم' : c.en} | ${t.brand}`,
      desc: lang === 'bn' ? `সূরা ${c.tr} (${c.ar}), ${num(c.v, 'bn')} আয়াত: আরবি উসমানি লিপি, ড. আবু বকর মুহাম্মাদ যাকারিয়ার বাংলা অনুবাদ ও তিলাওয়াত।` : lang === 'ar' ? `سورة ${c.ar}، ${num(c.v, 'ar')} آية، بالرسم العثماني مع التلاوة.` : `Read Surah ${c.tr} (${c.en}), ${c.v} ayahs, in the Uthmani script with the Saheeh International translation, Bengali translation and recitation.`,
      jsonld: [crumbLD([[t.brand, p + '/'], [t.navQuran, p + '/quran/'], [`${t.surah} ${c.tr}`, null]])],
      scripts: ['quran.js'],
      body: `
<div class="reader-bar" data-reader-bar data-surah="${s}" data-verses="${c.v}" data-lang="${lang}">
  <div class="wrap reader-bar-row">
    <label>${t.translation}
      <select data-tr-select>
        <option value="${primary || 'none'}">${primary === 'bn' ? 'বাংলা: আবু বকর যাকারিয়া' : primary === 'en' ? 'English: Saheeh International' : t.arabicOnly}</option>
        ${primary !== 'en' ? '<option value="en">English: Saheeh International</option>' : ''}
        ${primary !== 'bn' ? '<option value="bn">বাংলা: আবু বকর যাকারিয়া</option>' : ''}
        <option value="both">বাংলা + English</option>
        ${primary ? `<option value="none">${t.arabicOnly}</option>` : ''}
      </select></label>
    <label>${t.fontSize} <input type="range" min="1.4" max="3.4" step="0.2" value="2.2" data-font></label>
    <label>${t.reciter} <select data-reciter>${RECITERS.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" data-notes> ${t.notes}</label>
    <button type="button" class="btn-gold" data-play-all hidden>${t.listen}</button>
  </div>
</div>
<div class="wrap narrow">
  ${crumbs([[t.brand, p + '/'], [t.navQuran, p + '/quran/'], [`${num(s, lang)}. ${c.tr}`, null]])}
  <header class="surah-head">
    <p class="surah-ar" lang="ar" dir="rtl">سُورَةُ ${esc(c.ar)}</p>
    <h1>${num(s, lang)}. ${esc(c.tr)}${lang === 'en' ? ` <small>${esc(c.en)}</small>` : ''}</h1>
    <p class="muted">${num(c.v, lang)} ${t.ayahs} · ${c.type === 'meccan' ? t.meccan : t.medinan} · ${t.juz} ${num(juzOf(s, 1), lang)}</p>
    ${showBasmala ? `<p class="basmala" lang="ar" dir="rtl">${esc(BASMALA)}</p>` : ''}
  </header>
  <div class="ayahs" data-ayahs>
${ayahHtml}
  </div>
  <nav class="surah-nav">
    ${s > 1 ? `<a href="${p}/quran/${s - 1}/" rel="prev">← ${t.prev}: ${esc(surahIndex[s - 2].tr)}</a>` : '<span></span>'}
    ${s < 114 ? `<a href="${p}/quran/${s + 1}/" rel="next">${t.next}: ${esc(surahIndex[s].tr)} →</a>` : '<span></span>'}
  </nav>
  ${quranAttribution(lang)}
</div>
<audio data-audio preload="none"></audio>`,
    }));
  }
}

// ---------- Islamic hub sub-pages ----------
page('/islamic/', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Quran &amp; Islamic Knowledge | NIMONAS LIBRARY</title><meta name="description" content="Quran and Islamic knowledge at NIMONAS LIBRARY."><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/quran/"><link rel="canonical" href="${SITE}/quran/"></head><body><h1><a href="/quran/">Quran &amp; Islamic Knowledge</a></h1></body></html>`);
page('/islamic/hadith/', layout({
  pathname: '/islamic/hadith/', bodyClass: 'islamic',
  title: 'Hadith Library: the major collections | NIMONAS LIBRARY',
  desc: 'A guide to the major hadith collections (Sahih al-Bukhari, Sahih Muslim, the Sunan, Muwatta Malik, Riyad as-Salihin) with links to reliable free editions.',
  jsonld: [crumbLD([['NIMONAS LIBRARY', '/'], ['Quran & Islamic Knowledge', '/quran/'], ['Hadith', null]])],
  body: `<div class="wrap">${crumbs([['NIMONAS LIBRARY', '/'], ['Quran & Islamic Knowledge', '/quran/'], ['Hadith', null]])}
<h1>Hadith Library</h1>
<p class="lead">The major collections, with their compilers and where to read them free. NIMONAS does not yet host hadith text: no hadith source with clear redistribution terms has been verified, so each collection links to an established free edition instead.</p>
<p class="notice">We never invent or paraphrase a hadith, and we never assign a grading ourselves. Gradings shown on the linked sites are those sites' attributions to named scholars.</p>
<div class="dir-grid">${HADITH_COLLECTIONS.map((h) => `<article class="dir-card"><p class="ar-title" lang="ar" dir="rtl">${esc(h.ar)}</p><h2>${esc(h.en)}</h2><p class="muted">${esc(h.compiler)}</p><p>${esc(h.about)}</p><p>${h.links.map((l) => extLink(l.url, l.label)).join(' · ')}</p></article>`).join('')}</div>
<p class="muted small">External links have not yet been checked from our servers (see <a href="/about/sources/">Sources &amp; licences</a>).</p></div>`,
}));
page('/islamic/tafsir/', layout({
  pathname: '/islamic/tafsir/', bodyClass: 'islamic',
  title: 'Tafsir Library | NIMONAS LIBRARY',
  desc: 'Classical and contemporary tafsir works with author and edition details, and where to read them free.',
  body: `<div class="wrap">${crumbs([['NIMONAS LIBRARY', '/'], ['Quran & Islamic Knowledge', '/quran/'], ['Tafsir', null]])}
<h1>Tafsir Library</h1>
<p class="lead">Inside the Quran reader, the Bengali translation's explanatory notes by Dr. Abu Bakr Muhammad Zakaria (QuranEnc edition) open under each ayah, clearly separated from the translation. For the classical works below we link to established free editions. A classical work being old does not make a modern translation or edition public domain.</p>
<div class="dir-grid">${TAFSIR_WORKS.map((w) => `<article class="dir-card"><p class="ar-title" lang="ar" dir="rtl">${esc(w.ar)}</p><h2>${esc(w.en)}</h2><p class="muted">${esc(w.author)}</p><p>${esc(w.about)}</p><p>${w.links.map((l) => extLink(l.url, l.label)).join(' · ')}</p></article>`).join('')}</div></div>`,
}));
page('/islamic/books/', layout({
  pathname: '/islamic/books/', bodyClass: 'islamic',
  title: 'Islamic Books | NIMONAS LIBRARY',
  desc: 'Islamic books by subject: aqeedah, tafsir, hadith, fiqh, seerah, history and more.',
  body: `<div class="wrap">${crumbs([['NIMONAS LIBRARY', '/'], ['Quran & Islamic Knowledge', '/quran/'], ['Islamic books', null]])}
<h1>Islamic Books</h1>
<p class="lead">Subject structure for the Islamic collection. Titles appear here only after their rights are verified in the admin rights workflow: no Islamic book in the current catalogue has yet passed that check, so these subjects are empty rather than filled with unverified files.</p>
<ul class="subject-grid">${['Aqeedah', 'Tafsir', 'Hadith', 'Fiqh', 'Usul al-Fiqh', 'Seerah', 'History of Islam', 'Lives of the Sahabah', 'Lives of the Prophets', 'Islamic Ethics', 'Islamic Spirituality', 'Dua and Dhikr', 'Salah', 'Zakat', 'Fasting', 'Hajj and Umrah', 'Family and Society', 'Islamic Economics', 'Islamic Finance', 'Arabic Language', 'Quranic Arabic', 'Islamic Civilisation', 'Contemporary Islamic Issues', "Children's Islamic Education"].map((s) => `<li><span>${esc(s)}</span><small>0 verified titles</small></li>`).join('')}</ul>
<p>Know a free, legitimately licensed edition? <a href="/about/report/?type=suggest">Suggest a resource</a>: every suggestion goes through copyright review.</p></div>`,
}));
page('/islamic/media/', layout({
  pathname: '/islamic/media/', bodyClass: 'islamic',
  title: 'Islamic Audio & Video | NIMONAS LIBRARY',
  desc: 'Quran recitations and Islamic learning media from established sources.',
  body: `<div class="wrap">${crumbs([['NIMONAS LIBRARY', '/'], ['Quran & Islamic Knowledge', '/quran/'], ['Audio & video', null]])}
<h1>Islamic Audio &amp; Video</h1>
<h2>Recitation in the reader</h2>
<p>Every surah page streams ayah-by-ayah recitation from EveryAyah.com, with ${RECITERS.length} reciters: ${RECITERS.map((r) => esc(r.name)).join(', ')}. The play buttons appear only once the audio actually loads.</p>
<h2>Sources</h2>
<div class="dir-grid">${MEDIA_SOURCES.map((m) => `<article class="dir-card"><h3>${esc(m.name)}</h3><p>${esc(m.about)}</p><p>${extLink(m.url, m.url.replace(/^https:\/\//, ''))}</p></article>`).join('')}</div></div>`,
}));

// ---------- books ----------
// "Find other free editions": searches on legal free-book sites (searches, not claims that the title is there).
const OTHER_PG = ['Standard Ebooks', 'LibriVox', 'Open Library', 'Internet Archive', 'English Wikisource'];
const OTHER_BN = ['Bangla Wikisource (উইকিসংকলন)', 'Internet Archive', 'Open Library'];
const otherEditions = (b) => {
  const short = b.title.split(/[:;]/)[0].trim();
  const lead = b.agents.find((a) => a.role === 'author');
  const q = encodeURIComponent(b.origin === 'bnws' ? short : `${short}${lead ? ' ' + lead.name.split(' ').pop() : ''}`);
  const sites = FREE_SITES.filter((x) => (b.origin === 'bnws' ? OTHER_BN : OTHER_PG).includes(x.name) && x.search);
  return `<section class="other-eds"><h2>Find other free editions</h2><p class="muted small">Search these legal free libraries for other editions, audiobooks or scans of this title. Results are on their sites; availability varies. <a href="/free-books-online/">More free-book websites →</a></p><p class="chips">${sites.map((x) => `<a class="chip" href="${x.search(q)}" rel="noopener external nofollow">${esc(x.name)} ↗</a>`).join('')}</p></section>`;
};
const ROLE_LABEL = { author: '', translator: 'translator', editor: 'editor', illustrator: 'illustrator', contributor: 'contributor' };
// Unique page titles: editions that share a short title and author get a distinguishing detail.
const pageName = new Map();
{
  const by = (b) => (b.agents[0] ? (b.origin === 'bnws' ? ' – ' : ' by ') + b.agents[0].name : '');
  const steps = [
    (b) => b.title.split(':')[0] + by(b),
    (b) => (b.origin === 'bnws' ? b.title + by(b) + (b.year ? ` (${b.year})` : '') : b.title.slice(0, 110) + by(b)),
    (b) => (b.origin === 'bnws' ? b.title + by(b) + (b.year ? ` (${b.year})` : '') + (b.publisher ? `, ${b.publisher}` : '') : b.title.slice(0, 110) + by(b) + ` (Gutenberg #${b.source_id})`),
    (b) => (b.origin === 'bnws' ? b.title + by(b) + (b.year ? ` (${b.year})` : '') + ` [${b.wikidata || b.slug.split('-').pop()}]` : b.title.slice(0, 110) + by(b) + ` (Gutenberg #${b.source_id})`),
  ];
  let pending = books;
  for (let i = 0; i < steps.length && pending.length; i++) {
    // In each group of same-named editions, the most-read one keeps the plain name.
    const groups = new Map();
    for (const b of pending) { const k = steps[i](b); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
    const next = [];
    for (const [k, g] of groups) {
      if (g.length === 1 || i === steps.length - 1) { for (const b of g) pageName.set(b.id, k); continue; }
      g.sort((x, y) => rank(y) - rank(x));
      pageName.set(g[0].id, k);
      next.push(...g.slice(1));
    }
    pending = next;
  }
  // Last guard: any name still shared gets the record's own id.
  const same = new Map();
  for (const b of books) { const k = pageName.get(b.id); if (!same.has(k)) same.set(k, []); same.get(k).push(b); }
  for (const g of same.values()) if (g.length > 1) {
    g.sort((x, y) => rank(y) - rank(x));
    for (const b of g.slice(1)) pageName.set(b.id, b.origin === 'pg' ? `${pageName.get(b.id)} (Gutenberg #${b.source_id})` : `${pageName.get(b.id)} [${(b.index || b.slug).replace(/^[^:]*:/, '').replace(/\.(pdf|djvu)$/i, '')}]`);
  }
}
for (const b of books) {
  const isBn = b.origin === 'bnws';
  const L = b.languages.includes('bn') ? ' lang="bn"' : '';
  const authorsHtml = b.agents.map((a) => `<a href="${authorHref(a)}"${L}>${esc(a.name)}</a>${a.dates ? ` <span class="muted">(${esc(a.dates)})</span>` : ''}${a.role !== 'author' ? ` <span class="role">${esc(ROLE_LABEL[a.role] ?? a.role)}</span>` : ''}`).join('<br>') || (isBn ? '<span class="muted">Author not recorded on Wikisource <span lang="bn">(লেখকের নাম উল্লেখ নেই)</span></span>' : 'Anonymous');
  const ls = (u) => linkStatus.results[u];
  const actionLabel = (f) => f.kind === 'read' ? (isBn ? (b.work ? 'READ ONLINE' : 'VIEW SCANNED BOOK') : 'READ ONLINE') : `DOWNLOAD ${{ EPUB: 'EPUB', PDF: 'PDF', 'Kindle (KF8)': 'KINDLE', 'Plain text (UTF-8)': 'TXT' }[f.format] || f.format.toUpperCase()}`;
  // A format is shown unless the link checker found it broken.
  const shown = b.formats.filter((f) => !ls(f.url) || ls(f.url).ok);
  const actions = shown.map((f) => `<a class="${f.kind === 'read' ? 'btn-gold' : 'btn-outline'}" href="${f.url}" rel="noopener external"${f.download && !isBn ? ' download' : ''} data-track="${f.kind}" data-book="${b.id}">${actionLabel(f)}<small>${esc(f.format)}</small></a>`).join('');
  const reader = b.reader ? `<a class="btn-outline" href="/read/?id=${b.source_id}" data-track="reader" data-book="${b.id}">READ IN NIMONAS READER<small>font size, night mode, bookmarks</small></a>` : '';
  const abook = audioForBook.get(b.id);
  const listen = abook ? `<a class="btn-outline btn-listen" href="/audiobooks/${abook.slug}/" data-track="listen" data-book="${b.id}">🎧 LISTEN FREE<small>audiobook${abook.length ? ' · ' + abook.length : ''}</small></a>` : '';
  const relSet = new Set();
  for (const s of b.subjects) for (const x of bySubject.get(s) || []) { if (x !== b && x.categories[0] === b.categories[0]) relSet.add(x); if (relSet.size >= 6) break; }
  const related = [...relSet].slice(0, 6);
  const first = b.agents[0] && authors.get(b.agents[0].slug);
  const sameAuthor = first ? first.works.map((w) => byId.get(w.id)).filter((x) => x && x !== b).sort(byRank).slice(0, 6) : [];
  const cat = CATEGORIES.find((c) => c.slug === b.categories[0]);
  const verified = b.formats.map((f) => ls(f.url)).filter(Boolean);
  const pathname = `/book/${b.slug}/`;
  const short = b.title.split(':')[0];
  const by = b.agents[0] ? (isBn ? ' – ' : ' by ') + b.agents[0].name : '';
  const metaRows = isBn ? `
      <dt>Language</dt><dd>${b.languages.map(langName).join(', ')}</dd>
      ${b.subjects.length ? `<dt>Genre (Wikisource)</dt><dd lang="bn">${esc(b.subjects[0])}</dd>` : ''}
      <dt>Categories</dt><dd>${b.categories.map((c) => { const k = CATEGORIES.find((x) => x.slug === c); return `<a href="${c === 'quran-islamic' ? '/quran/' : `/category/${c}/`}">${esc(k.name.en)}</a> <span lang="bn">(${esc(k.name.bn)})</span>`; }).join(', ')}</dd>
      ${b.publisher ? `<dt>Publisher</dt><dd lang="bn">${esc(b.publisher)}</dd>` : ''}
      ${/file name/.test(b.attribution || '') ? `<dt>Name source</dt><dd class="small">The ${b.agents.length > 1 ? 'names come' : 'name comes'} from the scan's file name on Wikisource${b.attribution.includes('author page') ? ', and matches a Wikisource author page' : ''}.</dd>` : ''}
      ${b.year ? `<dt>Edition year</dt><dd>${esc(b.year)} <span class="muted small">(year of the scanned printed edition, as recorded on Wikisource)</span></dd>` : ''}
      <dt>Text status</dt><dd>${esc(STATUS_BN[b.status] || b.status)}</dd>
      <dt>Source</dt><dd><a href="${b.source.url}" rel="noopener">Bangla Wikisource</a> · <a href="${b.source.index_url}" rel="noopener">scan index</a>${b.wikidata ? ` · <a href="https://www.wikidata.org/wiki/${b.wikidata}" rel="noopener">Wikidata ${b.wikidata}</a>` : ''}</dd>
      <dt>Rights</dt><dd><b>${esc(b.rights.label)}</b>. ${esc(b.rights.note)}</dd>
      <dt>Record</dt><dd class="muted small">From the ${esc(b.rights.verified_from)}. Catalogue built ${BUILT}.</dd>` : `
      <dt>Language</dt><dd>${b.languages.map(langName).join(', ')}</dd>
      <dt>Subjects</dt><dd>${b.subjects.map((s) => `<a href="/search/?q=${encodeURIComponent(s.split(' -- ')[0])}">${esc(s)}</a>`).join('<br>') || '—'}</dd>
      <dt>Categories</dt><dd>${b.categories.map((c) => { const k = CATEGORIES.find((x) => x.slug === c); return `<a href="${c === 'quran-islamic' ? '/quran/' : `/category/${c}/`}">${esc(k.name.en)}</a>`; }).join(', ')}</dd>
      ${b.locc.length ? `<dt>LoC classification</dt><dd>${esc(b.locc.join(', '))}</dd>` : ''}
      <dt>Type</dt><dd>${esc(b.type)}</dd>
      <dt>Released on Project Gutenberg</dt><dd>${esc(b.issued || '—')} <span class="muted small">(digital release date, not first publication)</span></dd>
      ${b.pop ? `<dt>Downloads</dt><dd>${b.pop.toLocaleString('en')} <span class="muted small">in the last 30 days on gutenberg.org, as published by Project Gutenberg on ${esc(popularity.fetched)}</span></dd>` : ''}
      <dt>Source</dt><dd><a href="${b.source.url}" rel="noopener">${esc(b.source.name)} e-book #${b.source_id}</a></dd>
      <dt>Rights</dt><dd><b>${esc(b.rights.label)}</b>. ${esc(b.rights.note)} <a href="${b.rights.license_url}" rel="noopener">Licence</a>.</dd>
      <dt>Record</dt><dd class="muted small">From the ${esc(b.rights.verified_from)}. Catalogue built ${BUILT}.</dd>`;
  const note = isBn
    ? (b.formats.some((f) => f.download) ? 'EPUB and PDF files are generated on demand by Wikisource\'s own export tool (ws-export).' : 'This edition is read on Bangla Wikisource. No download is offered here because the licence is recorded on the scan\'s file page, not in our data.')
    : `${verified.length ? `Links checked ${esc(linkStatus.checked_at)}.` : 'Download links use Project Gutenberg\'s stable format URLs and have not yet been checked by our link monitor.'} No PDF is listed because Project Gutenberg does not publish one for this title.`;
  page(pathname, layout({
    pathname,
    title: isBn ? `${pageName.get(b.id)} | বাংলা বই | NIMONAS LIBRARY` : `${pageName.get(b.id)}: free ${b.formats.length ? 'EPUB, Kindle & online' : ''} | NIMONAS LIBRARY`,
    desc: (isBn
      ? `${b.title}${b.agents[0] ? ', ' + b.agents.map((a) => a.name).join(', ') : ''}${b.year ? ` (${b.year})` : ''}. বাংলা বই, বিনামূল্যে পড়ুন: Bangla book, free to read via Bangla Wikisource.`
      : `${b.title}${b.agents[0] ? ', by ' + b.agents[0].name : ''}. ${b.subjects.slice(0, 3).join('; ')}. Public domain in the USA; available free from Project Gutenberg.`).slice(0, 300),
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'Book', name: b.title, url: SITE + pathname, inLanguage: b.languages, author: b.agents.filter((a) => a.role === 'author').map((a) => ({ '@type': 'Person', name: a.name })), translator: b.agents.filter((a) => a.role === 'translator').map((a) => ({ '@type': 'Person', name: a.name })), about: b.subjects, isAccessibleForFree: true, sameAs: b.source.url, bookFormat: 'https://schema.org/EBook', ...(b.year ? { datePublished: b.year } : {}), license: b.rights.license_url },
      crumbLD([['Home', '/'], [cat.name.en, cat.slug === 'quran-islamic' ? '/quran/' : `/category/${cat.slug}/`], [short, null]]),
    ],
    body: `<div class="wrap">
${crumbs([['Home', '/'], [cat.name.en, cat.slug === 'quran-islamic' ? '/quran/' : `/category/${cat.slug}/`], [short, null]])}
<article class="book-detail">
  <div class="bd-cover">${cover(b, 'lg')}${adSlot('sidebar')}</div>
  <div class="bd-main">
    <h1${L}>${esc(b.title)}</h1>
    <p class="bd-authors">${authorsHtml}</p>
    <div class="bd-actions">${actions}${reader}${listen}<a class="btn-ghost" href="${b.source.url}" rel="noopener external">VISIT ORIGINAL SOURCE<small>${esc(b.source.name)}</small></a><button type="button" class="btn-ghost" data-save="${b.id}" data-title="${esc(b.title)}" data-slug="${b.slug}">☆ Save to My Library</button></div>
    ${adSlot('book')}
    <p class="muted small">${note}</p>
    <dl class="meta">${metaRows}
    </dl>
  </div>
</article>
${otherEditions(b)}
${sameAuthor.length ? `<section><h2>More by <span${L}>${esc(b.agents[0].name)}</span></h2><div class="shelf">${sameAuthor.map(bookCard).join('')}</div></section>` : ''}
${related.length ? `<section><h2>Similar books</h2><div class="shelf">${related.map(bookCard).join('')}</div></section>` : ''}
</div>`,
  }));
}

// ---------- authors ----------
for (const a of authors.values()) {
  if (a.works.length < 2) continue;
  const works = a.works.map((w) => byId.get(w.id)).sort(byRank);
  const pathname = `/author/${a.slug}/`;
  const isBn = a.slug.startsWith('bn-');
  const L = isBn ? ' lang="bn"' : '';
  const roles = [...new Set(a.works.map((w) => w.role))];
  page(pathname, layout({
    pathname, title: `${a.name}${a.dates ? ' (' + a.dates + ')' : ''}: ${isBn ? 'বাংলা বই · ' : ''}free books | NIMONAS LIBRARY`,
    desc: `Free, legally accessible works by or involving ${a.name}${a.dates ? ' (' + a.dates + ')' : ''}: ${works.length} title${works.length > 1 ? 's' : ''} in the NIMONAS catalogue${isBn ? ', from Bangla Wikisource' : ''}.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Person', name: a.name, url: SITE + pathname }],
    body: `<div class="wrap">${crumbs([['Home', '/'], ['Authors', '/authors/'], [a.name, null]])}<h1${L}>${esc(a.name)}</h1><p class="muted">${esc(a.dates)}</p>${adSlot(isBn ? 'bangla' : 'listing')}<p>${works.length} title${works.length > 1 ? 's' : ''} in the catalogue${roles.some((r) => r !== 'author') ? ` (as ${roles.map((r) => r === 'author' ? 'author' : ROLE_LABEL[r] || r).join(', ')})` : ''}.${isBn && a.ws ? ` <a href="https://bn.wikisource.org/wiki/লেখক:${encodeURIComponent((a.sort || a.name).replace(/ /g, '_'))}" rel="noopener">Author page on Bangla Wikisource</a>.` : ''}</p><div class="shelf grid">${works.map(bookCard).join('')}</div></div>`,
  }));
}
const authorsSorted = [...authors.values()].sort((x, y) => x.sort.localeCompare(y.sort, 'en'));
const azList = (list) => `<ul class="az">${list.map((a) => `<li><a href="${authorHref(a)}"${a.slug.startsWith('bn-') ? ' lang="bn"' : ''}>${esc(a.sort)}</a> <span class="muted small">${esc(a.dates)} · ${a.works.length}</span></li>`).join('')}</ul>`;
const enPeople = authorsSorted.filter((a) => !a.slug.startsWith('bn-'));
const bnPeople = authorsSorted.filter((a) => a.slug.startsWith('bn-')).sort((x, y) => y.works.length - x.works.length || x.name.localeCompare(y.name, 'bn'));
page('/authors/', layout({
  pathname: '/authors/', title: 'Authors A–Z | NIMONAS LIBRARY', desc: `${authorsSorted.length} authors, translators and editors in the NIMONAS catalogue.`,
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Authors', null]])}<h1>Authors A–Z</h1><p class="muted">${authorsSorted.length} people in the catalogue. <a href="/authors/bn/" lang="bn">বাংলা লেখক ও অনুবাদক (${bnPeople.length}) →</a></p>${azList(enPeople)}</div>`,
}));
page('/authors/bn/', layout({
  pathname: '/authors/bn/', title: 'বাংলা লেখক ও অনুবাদক | Bangla authors & translators | NIMONAS LIBRARY', desc: `${bnPeople.length} Bangla writers, translators and editors from Bangla Wikisource, with their free-to-read editions.`,
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Authors', '/authors/'], ['বাংলা', null]])}<h1 lang="bn">বাংলা লেখক ও অনুবাদক</h1><p class="muted">${bnPeople.length} people, ordered by number of editions in the catalogue.</p>${azList(bnPeople)}</div>`,
}));

// ---------- categories ----------
const catCard = (c, lang = 'en') => {
  const n = c.slug === 'quran-islamic' ? quranCount : (byCat.get(c.slug) || []).length;
  const href = c.slug === 'quran-islamic' ? `${LANGS[lang].prefix}/quran/` : `/category/${c.slug}/`;
  return `<a class="cat-card cat-${c.slug}" href="${href}"><span class="cat-name">${esc(c.name[lang])}</span><span class="cat-count">${n ? (c.slug === 'quran-islamic' ? `${num(114, lang)} ${T[lang].surahs}` : `${num(n, lang)} ${T[lang].titles}`) : T[lang].noTitlesYet}</span></a>`;
};
page('/categories/', layout({
  pathname: '/categories/', title: 'All categories | NIMONAS LIBRARY', desc: 'Browse the library by subject: 20 categories from Quran & Islamic Knowledge to Science, History and Literature.',
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Categories', null]])}<h1>Categories</h1><p class="muted">${T.en.honestCount}</p><div class="cat-grid">${CATEGORIES.map((c) => catCard(c)).join('')}</div></div>`,
}));
for (const c of CATEGORIES) {
  if (c.slug === 'quran-islamic') continue;
  const list = byCat.get(c.slug) || [];
  const pathname = `/category/${c.slug}/`;
  const subs = (SUBCATEGORIES[c.slug] || []).map((s) => ({ ...s, items: list.filter((b) => subcategoriesOf(b, c.slug).includes(s.key)) })).filter((s) => s.items.length);
  const inSub = new Set(subs.flatMap((s) => s.items));
  const rest = list.filter((b) => !inSub.has(b));
  const enN = list.filter((b) => b.origin === 'pg').length, bnN = list.length - enN;
  const crumbsC = [['Home', '/'], ['Categories', '/categories/'], [c.name.en, null]];
  const subNav = (cur) => subs.length ? `<nav class="subcat-nav" aria-label="Subcategories"><a class="chip${cur ? '' : ' on'}" href="${pathname}">All <span lang="bn">সব</span> <b>${num(list.length)}</b></a>${subs.map((s) => `<a class="chip${cur === s.key ? ' on' : ''}" href="${pathname}${s.key}/">${esc(s.en)} · <span lang="bn">${esc(s.bn)}</span> <b>${num(s.items.length)}</b></a>`).join('')}</nav>` : '';
  const split = (items, n) => { const en = items.filter((b) => b.origin === 'pg'), bnl = items.filter((b) => b.origin === 'bnws'); return `${bnl.length ? `<h3 class="subcat-lang" lang="bn">বাংলা বই <span class="muted small">${num(bnl.length)}</span></h3><div class="shelf grid">${bnl.slice(0, n).map(bookCard).join('')}</div>` : ''}${en.length ? `<h3 class="subcat-lang">English books <span class="muted small">${num(en.length)}</span></h3><div class="shelf grid">${en.slice(0, n).map(bookCard).join('')}</div>` : ''}`; };
  page(pathname, layout({
    pathname, noindex: list.length === 0,
    title: `${c.name.en} · ${c.name.bn}: free books | NIMONAS LIBRARY`,
    desc: `${list.length} free ${c.name.en.toLowerCase()} books in English and Bangla (${c.name.bn}), sorted into ${subs.length} subcategories: ${subs.map((s) => s.en).join(', ')}.`.slice(0, 300),
    jsonld: [crumbLD(crumbsC)],
    body: `<div class="wrap">${crumbs(crumbsC)}
<h1>${esc(c.name.en)} <small lang="bn">${esc(c.name.bn)}</small> <small lang="ar" dir="rtl">${esc(c.name.ar)}</small></h1>
<p class="muted">${list.length ? `${num(list.length)} titles: ${num(bnN)} in Bangla, ${num(enN)} in English.` : T.en.noTitlesYet} <span lang="bn">উপশ্রেণি বেছে নিন, অথবা নিচে সব দেখুন।</span></p>
${subNav('')}
<form class="cat-find" action="/browse/" role="search"><input type="hidden" name="cat" value="${c.slug}"><label class="sr" for="cf">Search in ${esc(c.name.en)}</label><input id="cf" name="q" type="search" placeholder="Search in ${esc(c.name.en)} · ${esc(c.name.bn)}-এ খুঁজুন…"><button class="btn-gold">Search</button></form>
${list.length ? adSlot('listing') : ''}
${subs.map((s) => `<section class="subcat" id="${s.key}"><div class="sec-head"><h2>${esc(s.en)} <span lang="bn" class="muted">${esc(s.bn)}</span></h2><a href="${pathname}${s.key}/">See all ${num(s.items.length)} →</a></div>${split(s.items, 12)}</section>`).join('')}
${rest.length ? `<section class="subcat" id="more"><div class="sec-head"><h2>More ${esc(c.name.en)} <span lang="bn" class="muted">আরও</span></h2><a href="/browse/?cat=${c.slug}&sort=popular">Browse all →</a></div>${split(rest, 12)}</section>` : ''}
<p><a class="btn-outline" href="/browse/?cat=${c.slug}">Filter and sort all ${num(list.length)} titles →</a></p>
</div>`,
  }));
  for (const s of subs) {
    const sp = `${pathname}${s.key}/`;
    const cr = [['Home', '/'], ['Categories', '/categories/'], [c.name.en, pathname], [s.en, null]];
    page(sp, layout({
      pathname: sp,
      title: `${s.en} · ${s.bn} (${c.name.en}): free books | NIMONAS LIBRARY`,
      desc: `${s.items.length} free books in ${s.en} (${s.bn}), part of ${c.name.en} at NIMONAS LIBRARY, in English and Bangla.`,
      jsonld: [crumbLD(cr)],
      body: `<div class="wrap">${crumbs(cr)}
<h1>${esc(s.en)} <small lang="bn">${esc(s.bn)}</small></h1>
<p class="muted">${num(s.items.length)} titles in <a href="${pathname}">${esc(c.name.en)}</a>, most read first.</p>
${subNav(s.key)}
${adSlot('listing')}
${split(s.items, 240)}
${s.items.length > 240 ? `<p><a class="btn-outline" href="/browse/?cat=${c.slug}&q=${encodeURIComponent(s.en)}">See more →</a></p>` : ''}
</div>`,
    }));
  }
}

// ---------- collections ----------
for (const col of COLLECTIONS) {
  page(`/collections/${col.slug}/`, layout({
    pathname: `/collections/${col.slug}/`, title: `${col.title}${col.title_bn ? ' | ' + col.title_bn : ''} | NIMONAS LIBRARY`, desc: `${col.blurb} ${col.items.length} free titles.`,
    body: `<div class="wrap">${crumbs([['Home', '/'], ['Collections', '/collections/'], [col.title, null]])}<h1>${esc(col.title)}${col.title_bn ? ` <small lang="bn">${esc(col.title_bn)}</small>` : ''}</h1><p class="lead">${esc(col.blurb)}</p>${adSlot(col.slug === 'bangla-classics' || col.slug === 'translated-into-bangla' ? 'bangla' : 'listing')}<p class="muted small">${esc(col.note || 'Editor\'s selection from titles verified in the catalogue. Every item is public domain in the USA via Project Gutenberg.')} ${col.items.length} titles.</p><div class="shelf grid">${col.items.map(bookCard).join('')}</div></div>`,
  }));
}
page('/collections/', layout({
  pathname: '/collections/', title: 'Featured collections | NIMONAS LIBRARY', desc: 'Editorial collections of great free books.',
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Collections', null]])}<h1>Featured collections</h1><div class="col-grid">${COLLECTIONS.map((c) => `<a class="col-card" href="/collections/${c.slug}/"><h2>${esc(c.title)}</h2><p>${esc(c.blurb)}</p><span>${c.items.length} titles</span></a>`).join('')}</div></div>`,
}));

// ---------- learning journeys ----------
const byIds = (ids) => pick(ids).map((b) => ({ label: b.title.split(':')[0], href: `/book/${b.slug}/`, kind: 'Book' }));
const firstOf = (pred, n = 3) => books.filter(pred).slice(0, n).map((b) => ({ label: b.title.split(':')[0], href: `/book/${b.slug}/`, kind: 'Book' }));
const qlink = (s, label) => ({ label, href: `/quran/${s}/`, kind: 'Quran' });
const JOURNEYS = [
  { slug: 'introduction-to-islam', title: 'Introduction to Islam', level: 'Beginner', steps: [
    ['Begin with the Opening', [qlink(1, 'Surah Al-Fatihah (1)'), qlink(112, 'Surah Al-Ikhlas (112): the oneness of God')]],
    ['Introduction to the Quran', [qlink(2, 'Surah Al-Baqarah (2), ayahs 1–5: guidance and the believers'), { label: 'Tafsir Library: how commentary works', href: '/islamic/tafsir/', kind: 'Guide' }]],
    ['The five pillars in the Quran', [qlink(2, 'Al-Baqarah 2:183–185 (fasting)'), qlink(22, 'Surah Al-Hajj (22)')]],
    ['Life of the Prophet ﷺ', [qlink(33, 'Surah Al-Ahzab (33)'), qlink(48, 'Surah Al-Fath (48)')]],
    ['Introduction to Hadith', [{ label: 'Hadith Library: the major collections', href: '/islamic/hadith/', kind: 'Guide' }]],
    ['Character and ethics', [qlink(31, 'Surah Luqman (31): a father\'s counsel'), qlink(49, 'Surah Al-Hujurat (49): conduct and community')]],
  ] },
  { slug: 'understanding-the-quran', title: 'Understanding the Quran', level: 'Intermediate', steps: [
    ['Structure: surahs, ayahs and juz', [{ label: 'Surah and juz index', href: '/quran/', kind: 'Quran' }]],
    ['Reading with translation and notes', [qlink(1, 'Al-Fatihah with Bengali notes (turn on "Translator\'s notes")')]],
    ['Major themes', [qlink(36, 'Surah Ya-Sin (36)'), qlink(55, 'Surah Ar-Rahman (55)'), qlink(67, 'Surah Al-Mulk (67)')]],
    ['Introduction to Tafsir', [{ label: 'Tafsir Library', href: '/islamic/tafsir/', kind: 'Guide' }]],
  ] },
  { slug: 'world-history', title: 'World History', level: 'Beginner → Advanced', steps: [
    ['Ancient civilisations', firstOf((b) => b.shelves.includes('History - Ancient'))],
    ['Medieval history', firstOf((b) => b.shelves.includes('History - Medieval/Middle Ages'))],
    ['Early modern world', firstOf((b) => b.shelves.includes('History - Early Modern (c. 1450-1750)'))],
    ['Revolutions and the modern age', byIds([1, 147, 61, 815])],
    ['Warfare and strategy', byIds([132]).concat(firstOf((b) => b.shelves.includes('History - Warfare'), 2))],
  ] },
  { slug: 'science-and-mathematics', title: 'Science & Mathematics', level: 'Beginner → Advanced', steps: [
    ['Mathematics', firstOf((b) => b.categories.includes('mathematics-statistics'))],
    ['Physics', firstOf((b) => b.shelves.includes('Science - Physics'))],
    ['Biology and evolution', byIds([1228]).concat(firstOf((b) => b.shelves.includes('Science - Biology'), 2))],
    ['Engineering and technology', firstOf((b) => b.categories.includes('engineering'))],
  ] },
  { slug: 'philosophy-and-critical-thinking', title: 'Philosophy & Critical Thinking', level: 'Beginner → Advanced', steps: [
    ['Introduction to philosophy', firstOf((b) => b.shelves.includes('Philosophy & Ethics'))],
    ['Political philosophy', byIds([1232, 147, 61, 815])],
    ['Satire and argument', byIds([1080])],
  ] },
].map((j) => ({ ...j, steps: j.steps.filter(([, items]) => items.length) }));
for (const j of JOURNEYS) {
  page(`/journeys/${j.slug}/`, layout({
    pathname: `/journeys/${j.slug}/`, title: `${j.title}: a learning journey | NIMONAS LIBRARY`, desc: `A step-by-step ${j.level.toLowerCase()} reading path: ${j.title}.`,
    scripts: ['journey.js'],
    body: `<div class="wrap narrow">${crumbs([['Home', '/'], ['Learning Journeys', '/journeys/'], [j.title, null]])}<h1>${esc(j.title)}</h1><p class="muted">${esc(j.level)} · ${j.steps.length} stages · progress is saved on this device${' '}and in your account when signed in.</p>
<ol class="journey" data-journey="${j.slug}">${j.steps.map(([title, items], i) => `<li><label class="check"><input type="checkbox" data-step="${i}"> <b>${i + 1}. ${esc(title)}</b></label><ul>${items.map((it) => `<li><span class="kind">${it.kind}</span> <a href="${it.href}">${esc(it.label)}</a></li>`).join('')}</ul></li>`).join('')}</ol></div>`,
  }));
}
page('/journeys/', layout({
  pathname: '/journeys/', title: 'Learning Journeys | NIMONAS LIBRARY', desc: 'Guided reading paths: Introduction to Islam, Understanding the Quran, World History, Science, Philosophy.',
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Learning Journeys', null]])}<h1>Learning Journeys</h1><p class="lead">Know what to read next. Each stage links to real resources in the library.</p><div class="col-grid">${JOURNEYS.map((j) => `<a class="col-card" href="/journeys/${j.slug}/"><h2>${esc(j.title)}</h2><p>${esc(j.level)}</p><span>${j.steps.length} stages</span></a>`).join('')}</div></div>`,
}));

// ---------- explorer ----------
const explorer = CATEGORIES.filter((c) => c.slug !== 'quran-islamic' && (byCat.get(c.slug) || []).length).map((c) => {
  const subj = {};
  for (const b of byCat.get(c.slug)) for (const s of b.subjects) { const k = s.split(' -- ')[0]; (subj[k] ||= []).push(b.slug); }
  return { slug: c.slug, name: c.name.en, count: byCat.get(c.slug).length, topics: Object.entries(subj).sort((a, b) => b[1].length - a[1].length).slice(0, 10).map(([name, slugs]) => ({ name, count: slugs.length, books: slugs.slice(0, 5).map((s) => ({ s, t: bySlug.get(s).title.split(':')[0] })) })) };
});
explorer.unshift({ slug: 'quran-islamic', name: 'Quran & Islamic Knowledge', count: 114, topics: [
  { name: 'The Quran: 114 surahs', count: 114, link: '/quran/' }, { name: 'Tafsir', count: TAFSIR_WORKS.length, link: '/islamic/tafsir/' }, { name: 'Hadith collections', count: HADITH_COLLECTIONS.length, link: '/islamic/hadith/' }, { name: 'Recitation', count: RECITERS.length, link: '/islamic/media/' }, { name: 'Learning journey: Introduction to Islam', count: 6, link: '/journeys/introduction-to-islam/' },
] });
write('data/explorer.json', JSON.stringify(explorer));
page('/explorer/', layout({
  pathname: '/explorer/', title: 'Knowledge Explorer | NIMONAS LIBRARY', desc: 'Explore connected topics and jump straight to the books that cover them.',
  scripts: ['explorer.js'],
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Knowledge Explorer', null]])}<h1>Knowledge Explorer</h1><p class="lead">Pick a field. See how its topics connect, then open the books behind each one. The map is built from the subject headings of real catalogue records.</p>
<div class="explorer"><div class="ex-fields" data-fields role="tablist"></div><svg class="ex-map" data-map viewBox="0 0 800 520" role="group" aria-label="Topic map"></svg><div class="ex-detail" data-detail aria-live="polite"></div></div></div>`,
}));

// ---------- browse, search, reader, account, library, admin, about ----------
const app = (pathname, title, body, scripts, noindex = true) => page(pathname, layout({ pathname, title: `${title} | NIMONAS LIBRARY`, desc: title, body, scripts, noindex }));
app('/browse/', 'Browse the catalogue', `<div class="wrap">${crumbs([['Home', '/'], ['Browse', null]])}<h1>Browse the catalogue</h1>
${adSlot('listing')}
<div class="browse"><form class="filters" data-filters aria-label="Filters">
<label>Keyword <input name="q" type="search"></label>
<label>Category <select name="cat"><option value="">All</option>${CATEGORIES.filter((c) => c.slug !== 'quran-islamic').map((c) => `<option value="${c.slug}">${esc(c.name.en)}</option>`).join('')}</select></label>
<label>Language <select name="lang"><option value="">All</option>${[...new Set(books.flatMap((b) => b.languages))].map((l) => `<option value="${l}">${langName(l)}</option>`).join('')}</select></label>
<label>Format <select name="fmt"><option value="">Any</option><option>EPUB</option><option>Kindle (KF8)</option><option>PDF</option><option>Plain text (UTF-8)</option></select></label>
<label>Source <select name="src"><option value="">All</option><option value="pg">Project Gutenberg (English &amp; more)</option><option value="bnws">Bangla Wikisource (বাংলা)</option></select></label>
<label>Type <select name="type"><option value="">Any</option>${[...new Set(books.map((b) => b.type))].map((t) => `<option>${t}</option>`).join('')}</select></label>
<label>Rights <select name="rights"><option value="">Any</option><option value="public_domain">Public domain</option><option value="cc">Creative Commons</option><option value="free_to_read">Free to read at source</option></select></label>
<label>Sort <select name="sort"><option value="popular">Most read first</option><option value="title">Title</option><option value="author">Author</option><option value="recent">Recently added (to Gutenberg)</option><option value="oldest">Earliest added</option></select></label>
</form><div><p class="muted" data-count aria-live="polite"></p><div class="shelf grid" data-results></div><button class="btn-outline" data-more hidden>Show more</button></div></div></div>`, ['browse.js']);
app('/search/', 'Search', `<div class="wrap">${crumbs([['Home', '/'], ['Search', null]])}<h1>Search</h1>
<form class="big-search" data-search-page role="search" aria-label="Search the library"><input name="q" type="search" aria-label="Search" placeholder="${esc(T.en.searchPlaceholder)}"><button class="btn-gold">Search</button></form>
${adSlot('search')}
<div data-search-results aria-live="polite"></div></div>`, ['search-page.js']);
app('/read/', 'Reader', `<div class="reader" data-reader><div class="reader-top"><a href="/" class="btn-ghost r-back" data-r-back aria-label="Back to the book page">←</a><h1 class="reader-title" data-r-title>Loading…</h1><div class="reader-ctrl"><button data-r="smaller" aria-label="Smaller text">A−</button><button data-r="bigger" aria-label="Larger text">A+</button><button data-r="theme" aria-label="Day or night"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button><button data-r="toc" aria-label="Contents">☰</button><button data-r="find" aria-label="Search in book"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button data-r="mark" aria-label="Bookmark">☆</button></div></div><div class="reader-progress"><span data-r-progress></span></div><aside class="reader-toc" data-r-toc hidden aria-label="Contents"></aside><div class="reader-scrim" data-r-scrim hidden></div><form class="reader-find" data-r-find hidden role="search"><input type="search" placeholder="Search in this book" aria-label="Search in this book" enterkeyhint="search"><span class="r-hits" data-r-hits aria-live="polite"></span><button type="button" data-f="prev" aria-label="Previous match" disabled>↑</button><button type="button" data-f="next" aria-label="Next match" disabled>↓</button><button type="button" data-f="close" aria-label="Close search">✕</button></form><article class="reader-body" data-r-body></article></div>`, ['reader.js']);
app('/r/', 'Resource', `<div class="wrap">${crumbs([['Home', '/'], ['Resource', null]])}<div data-resource><p class="muted">Loading…</p></div></div>`, ['resource.js']);
app('/account/', 'Sign in', `<div class="wrap narrow">${crumbs([['Home', '/'], ['Account', null]])}<div data-account></div></div>`, ['account.js']);
app('/library/', 'My Library', `<div class="wrap">${crumbs([['Home', '/'], ['My Library', null]])}<h1>My Library</h1><div data-my-library></div></div>`, ['library.js']);
app('/admin/', 'Administration', `<div class="wrap admin" data-admin><p>Loading…</p></div>`, ['admin.js']);
const IA_SEARCH = []; // old scans at Internet Archive, added to the site search (data/archive-bn.json)
// ---------- 50 World Classics (curated, public domain, with a Persian section) ----------
{
  const bnById = new Map(bnBooks.map((b) => [b.slug, b]));
  const bnLink = (x) => {
    if (x.ia) return { ...x, href: `https://archive.org/details/${x.ia}`, ext: true };
    const b = bnById.get('bn/' + x.slug);
    if (!b && heldBn.has('bn/' + x.slug)) return null; // waits for copyright or for its writer's dates (rights.mjs)
    if (!b) throw new Error('World Classics: Bangla edition not in the catalogue: ' + x.slug);
    return { ...x, href: `/book/${b.slug}/` };
  };
  const pgAll = new Map([...pgBooks, ...longTail].map((b) => [String(b.source_id), b]));
  const items = WORLD_CLASSICS.map((c) => {
    const rec = c.pg ? pgAll.get(String(c.pg)) : null;
    const href = rec ? (featuredPg.has(rec.source_id) ? `/book/${rec.slug}/` : `/ebook/${c.pg}/`) : c.alt?.url;
    const bnEd = (BANGLA_EDITIONS[c.pg ?? c.title] || []).map((x) => bnLink(x)).filter(Boolean);
    return { ...c, rec, href, ext: !rec, bnEd };
  });
  const missing = items.filter((c) => c.pg && !c.rec).map((c) => c.pg);
  if (missing.length) throw new Error('World Classics: Gutenberg numbers not in the catalogue: ' + missing.join(', '));
  const died = (d) => (/^\d+$/.test(d) ? d : esc(d));
  const shelf = BANGLA_SHELF.map((g) => ({ ...g, books: g.books.map((bk) => ({ ...bk, items: bk.items.map((x) => bnLink(x)).filter(Boolean) })).filter((bk) => bk.items.length) })).filter((g) => g.books.length);
  // Internet Archive scans also go into the site search (data/archive-bn.json).
  const iaDocs = [
    ...items.flatMap((c) => c.bnEd.filter((x) => x.ia).map((x) => [x, c.title, c.author])),
    ...shelf.flatMap((g) => g.books.flatMap((bk) => bk.items.filter((x) => x.ia).map((x) => [x, bk.en, bk.author]))),
  ].map(([x, en, au]) => ({ t: x.title, b: x.by, y: x.year, k: x.kind, en, au, h: x.href }));
  IA_SEARCH.push(...iaDocs);
  const xa = (x) => (x.ext ? ' rel="noopener external"' : '');
  const src = (x) => (x.ext ? ' <span class="wc-src">Internet Archive ↗</span>' : '');
  const edLi = (x) => `<li><a href="${x.href}"${xa(x)} lang="bn">${esc(x.title)}</a>${src(x)} <span lang="bn">${esc(x.by)}</span> <span class="muted small">· ${esc(x.year)} · ${esc(x.kind)}${x.died ? ` · translator d. ${esc(x.died)}` : ''}</span>${x.caution ? ` <span class="wc-caution small">${esc(x.caution)}</span>` : ''}</li>`;
  const bnCount = items.reduce((n, c) => n + c.bnEd.length, 0);
  const card = (c) => `<article class="wc-card" id="wc-${c.pg || 'x' + slugify(c.title, 20)}">
  <a class="wc-cover" href="${c.href}"${c.ext ? ' rel="noopener external"' : ''} tabindex="-1" aria-hidden="true">${c.rec ? cover(c.rec) : `<div class="cover" style="--h:150"><span class="cover-t">${esc(c.title)}</span><span class="cover-a">${esc(c.author)}</span></div>`}</a>
  <div class="wc-body">
    <h3><a href="${c.href}"${c.ext ? ' rel="noopener external"' : ''}>${esc(c.title)}</a></h3>
    <p class="wc-bn" lang="bn">${esc(c.bn)}</p>
    <p class="wc-meta">${esc(c.author)} <span class="muted">· ${esc(c.nat)} · d. ${died(c.died)}</span></p>
    <p class="wc-genre"><span class="chip">${esc(c.genre)}</span></p>
    <p class="muted small">${c.pg ? `Project Gutenberg #${c.pg}` : esc(c.alt.name)}: ${esc(c.edition)}</p>
    ${c.caution ? `<p class="wc-caution small">${esc(c.caution)}</p>` : ''}
    ${c.bnNote ? `<p class="small" lang="en">${esc(c.bnNote)}</p>` : ''}
    ${c.bnEd.length ? `<details class="wc-bned"><summary><span lang="bn">পুরোনো বাংলা অনুবাদ</span> <b>${c.bnEd.length}</b></summary><ul class="plain">${c.bnEd.map(edLi).join('')}</ul></details>` : ''}
    <p class="wc-actions"><a class="btn-gold" href="${c.href}"${c.ext ? ' rel="noopener external"' : ''}>${c.ext ? 'Find a scan ↗' : 'Read free'}</a>${c.pg ? ` <a class="btn-ghost" href="https://www.gutenberg.org/ebooks/${c.pg}" rel="noopener external">Gutenberg ↗</a>` : ''} <a class="btn-ghost" href="/search/?q=${encodeURIComponent(c.bn.split(' (')[0])}" lang="bn">বাংলায় খুঁজুন</a></p>
  </div>
</article>`;
  const count = (k) => items.filter((c) => c.region === k).length;
  page('/world-classics/', layout({
    pathname: '/world-classics/',
    title: '50 World Classics in the Public Domain, with Persian classics | বিশ্বসাহিত্যের ৫০ ক্লাসিক | NIMONAS LIBRARY',
    desc: '50 famous world classics free to read: Persian (Ferdowsi, Khayyam, Rumi, Saadi, Hafez), European, Russian, American and Asian. Every author died before 1955, in old translations that are also public domain.',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: '50 World Classics', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Book', name: c.title, author: { '@type': 'Person', name: c.author }, url: c.ext ? c.href : SITE + c.href } })) }],
    body: `<section class="hero wc-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · CURATED</p>
  <p class="hero-bn" lang="bn">বিশ্বসাহিত্যের ৫০টি অমর ক্লাসিক</p>
  <h1>50 World Classics, free for everyone</h1>
  <p class="lead">From Ferdowsi's Shahnameh to Tolstoy's War and Peace: every author on this list died before 1955, and every edition we point to was translated by someone who also died long ago. Read them here, download them from Project Gutenberg, or look for a Bangla edition.</p>
  <nav class="chips wc-nav" aria-label="Regions">${WORLD_CLASSICS_REGIONS.map((r) => `<a class="chip" href="#${r.key}"><span lang="bn">${esc(r.bn)}</span> <b>${count(r.key)}</b></a>`).join('')}<a class="chip" href="#table">Full table</a><a class="chip" href="#bangla"><span lang="bn">বাংলা অনুবাদ</span></a></nav>
</div></section>
<div class="wrap wc-main">
  ${adSlot('world-classics')}
  <aside class="notice wc-why"><b>Why these are free.</b> In most countries a book becomes public domain 70 years after its author's death; for a translation, the translator's death counts too. Every original author here died before 1955, and every translator we list died before 1956 (one exception is marked). A few countries protect works for longer (Mexico: 100 years), so authors who died after 1925 (Tagore, Doyle, Gibran, Iqbal) may still be protected there.</aside>
  ${WORLD_CLASSICS_REGIONS.map((r) => `<section id="${r.key}" class="wc-region${r.key === 'persian' ? ' wc-persian' : ''}">
    <div class="sec-head"><h2>${esc(r.en)} <span lang="bn" class="muted">${esc(r.bn)}</span></h2><span class="muted">${count(r.key)} books</span></div>
    <p class="muted">${esc(r.blurb)}</p>
    <div class="wc-grid">${items.filter((c) => c.region === r.key).map(card).join('')}</div>
  </section>`).join('')}
  <section id="table">
    <h2>Full table <span lang="bn" class="muted">পূর্ণ তালিকা</span></h2>
    <div class="table-wrap"><table class="wc-table">
      <thead><tr><th>#</th><th>Book title (English)</th><th>Suggested Bangla title</th><th>Author &amp; nationality</th><th>Author died</th><th>Genre</th><th>Best public-domain English source</th></tr></thead>
      <tbody>${items.map((c, i) => `<tr><td>${i + 1}</td><td><a href="${c.href}"${c.ext ? ' rel="noopener external"' : ''}>${esc(c.title)}</a></td><td lang="bn">${esc(c.bn)}</td><td>${esc(c.author)}, ${esc(c.nat)}</td><td>${died(c.died)}</td><td>${esc(c.genre)}</td><td>${c.pg ? `<a href="https://www.gutenberg.org/ebooks/${c.pg}" rel="noopener external">Project Gutenberg #${c.pg}</a>` : `<a href="${c.alt.url}" rel="noopener external">${esc(c.alt.name)}</a>`}<br><span class="muted small">${esc(c.edition)}</span>${c.caution ? '<br><span class="wc-caution small">See note</span>' : ''}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>
  <section id="bangla" class="wc-bnsec">
    <h2>Old Bangla translations <span lang="bn" class="muted">পুরোনো বাংলা অনুবাদ</span></h2>
    <p class="muted">${bnCount} public-domain Bangla editions of ${items.filter((c) => c.bnEd.length).length} of these classics, linked to our library (from Bangla Wikisource) or to old scans at Internet Archive. In Bangladesh and India a translation is free to share once its translator has been dead for 60 years (died in 1965 or earlier); the translator's death year is shown where we could confirm it.</p>
    <div class="table-wrap"><table class="wc-table">
      <thead><tr><th>Classic</th><th>Bangla edition</th><th>Translator</th><th>Published</th><th>Translator died</th><th>Kind</th></tr></thead>
      <tbody>${items.filter((c) => c.bnEd.length).flatMap((c) => c.bnEd.map((x, j) => `<tr>${j ? '' : `<td rowspan="${c.bnEd.length}"><a href="#wc-${c.pg || 'x' + slugify(c.title, 20)}">${esc(c.title)}</a></td>`}<td lang="bn"><a href="${x.href}"${xa(x)}>${esc(x.title)}</a>${src(x)}</td><td lang="bn">${esc(x.by)}</td><td>${esc(x.year)}</td><td>${x.died ? esc(x.died) : '<span class="wc-caution small">not confirmed</span>'}</td><td>${esc(x.kind)}</td></tr>`)).join('')}</tbody>
    </table></div>
    <h3 id="more-bangla">More classics in old Bangla translation <span lang="bn" class="muted">আরও ক্লাসিক, পুরোনো বাংলা অনুবাদে</span></h3>
    ${shelf.map((g) => `<section class="wc-shelf"><h4>${esc(g.en)} <span lang="bn" class="muted">${esc(g.bn)}</span></h4><div class="wc-shelf-grid">${g.books.map((bk) => `<div class="wc-shelf-book"><p><b>${esc(bk.en)}</b> <span class="muted small">${esc(bk.author)}</span></p><ul class="plain">${bk.items.map(edLi).join('')}</ul></div>`).join('')}</div></section>`).join('')}
    <p class="muted small">Searched: all of Bangla Wikisource and all 55,380 Bangla texts at Internet Archive. We found no public-domain Bangla translation of Dante, Cervantes, Goethe, Hugo, Dumas, Flaubert, Austen, Mary Shelley, Dickens, the Brontës, Conan Doyle, the Russian and American classics, Jami, Hujwiri, Iqbal, Laozi, Confucius, Genji or Gibran. Bangla translations of many of them exist, but they were made after 1940 by translators who died after 1965, so they are still protected and we do not link them.</p>
  </section>
  <section class="prose">
    <h2>Notes for readers and translators</h2>
    <ul>
      <li><b>Bangla titles</b> are suggestions for a reader's or translator's use. Many of these books already have Bangla translations; those are still under copyright unless the translator died more than 60 years ago (the term in both Bangladesh and India), so use our search to find public-domain Bangla editions on Bangla Wikisource.</li>
      <li><b>Modern translations are not free</b>, even of ancient books. A Rumi or Hafez translation made in the 1990s belongs to its translator; only the old translations listed here are public domain.</li>
      <li><b>The Art of War</b> and <b>The Tale of Genji</b> are not linked in their famous Giles (d. 1958) and Waley (d. 1966) translations, which are still protected in many countries. Genji is listed in Suematsu's older version.</li>
      <li>Checked against Project Gutenberg's official catalogue, ${BUILT}.</li>
    </ul>
  </section>
</div>`,
  }));
}

// ---------- Modern Classics (1900–1930, free in the USA and in Bangladesh/India) ----------
{
  const pgAll = new Map([...pgBooks, ...longTail].map((b) => [String(b.source_id), b]));
  const items = MODERN_CLASSICS.map((c) => {
    const rec = pgAll.get(String(c.pg));
    if (!rec) throw new Error('Modern Classics: Gutenberg number not in the catalogue: ' + c.pg);
    return { ...c, rec, href: featuredPg.has(rec.source_id) ? `/book/${rec.slug}/` : `/ebook/${c.pg}/` };
  });
  const card = (c) => `<article class="wc-card">
  <a class="wc-cover" href="${c.href}" tabindex="-1" aria-hidden="true">${cover(c.rec)}</a>
  <div class="wc-body">
    <h3><a href="${c.href}">${esc(c.title)}</a></h3>
    <p class="wc-bn" lang="bn">${esc(c.bn)}</p>
    <p class="wc-meta">${esc(c.author)} <span class="muted">· ${esc(c.nat)} · ${c.year} · d. ${c.died}</span></p>
    <p class="wc-genre"><span class="chip">${esc(c.genre)}</span></p>
    <p class="small">${esc(c.why)}</p>
    <p class="wc-actions"><a class="btn-gold" href="${c.href}">Read free</a></p>
  </div>
</article>`;
  page('/modern-classics/', layout({
    pathname: '/modern-classics/',
    title: `Modern Classics, now free: ${items.length} famous 20th-century books | আধুনিক ক্লাসিক | NIMONAS LIBRARY`,
    desc: `Read free: The Great Gatsby, A Farewell to Arms, Mrs. Dalloway, The Maltese Falcon, Winnie-the-Pooh, The Prophet, Siddhartha and more famous books of 1900 to 1930, now out of copyright.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Modern Classics', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + c.href, name: c.title })) }],
    body: `<section class="hero wc-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · NEWLY FREE</p>
  <p class="hero-bn" lang="bn">আধুনিক ক্লাসিক: বিংশ শতকের বিখ্যাত বই, এখন সবার জন্য বিনামূল্যে</p>
  <h1>Modern Classics, now free</h1>
  <p class="lead">${items.length} of the most famous books of the 20th century. Each was published in 1930 or earlier and its author died in 1965 or earlier, so it is out of copyright in the USA <b>and</b> in Bangladesh and India.</p>
</div></section>
<div class="wrap wc-main">
  ${adSlot('listing')}
  <div class="wc-grid">${items.map(card).join('')}</div>
  <aside class="notice"><b>Why not newer books?</b> Books stay under copyright for 60 years after the author's death in Bangladesh and India, and for 95 years after publication in the USA. Every year more famous books become free, and we add them here. <span lang="bn">নতুন বই কপিরাইটমুক্ত হলেই আমরা এখানে যোগ করব।</span></aside>
  <p class="muted small">More: <a href="/world-classics/">50 World Classics</a> · <a href="/famous-bangla-books/">বিখ্যাত বাংলা বই</a> · <a href="/audiobooks/">Audiobooks</a></p>
</div>`,
  }));
}

// ---------- Famous Bangla books (বিখ্যাত বাংলা বই) ----------
{
  const N = (x) => x.replace(/[\s\-‐–—‌‍()।,.?!]/g, '').replace(/ড়/g, 'ড়').replace(/য়/g, 'য়');
  const bnRank = (b) => ({ validated: 3, proofread: 2, scan: 1 }[b.status] || 0) + (b.work ? 2 : 0);
  const authorsF = FAMOUS_BANGLA.map((a) => ({ ...a, works: a.works.map((w) => {
    // The title must be the work's title, optionally followed by a volume, genre word, year or the author's name
    // ("মেঘনাদবধ কাব্য (দ্বিতীয় খণ্ড)" is fine; "রাজা ও রাণী" is not "রাজা").
    const OK_REST = /^(কাব্য|নাটক|কবিতাবলী|উপন্যাস|ইত্যাদি|প্রথম|দ্বিতীয়|তৃতীয়|চতুর্থ|পঞ্চম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|খণ্ড|ভাগ|পর্ব|[০-৯0-9]|রবীন্দ্রনাথ|বঙ্কিম|শরৎ|ঈশ্বরচন্দ্র|অবনীন্দ্রনাথ|প্রবোধকুমার|সুকান্ত|মাইকেল|বিভূতিভূষণ|জীবনানন্দ|দ্বিজেন্দ্রলাল|দীনবন্ধু)/;
    const fits = (b) => { const t = N(b.title), k = N(w.title); return t === k || (t.startsWith(k) && OK_REST.test(t.slice(k.length))); };
    const hits = bnBooks.filter((b) => fits(b) && b.agents.some((g) => [].concat(a.match).some((m) => g.name.includes(m))));
    const exact = (b) => (N(b.title) === N(w.title) ? 1 : 0);
    hits.sort((x, y) => bnRank(y) - bnRank(x) || exact(y) - exact(x) || (x.year || '9999').localeCompare(y.year || '9999'));
    const b = hits[0];
    if (b) return { ...w, href: `/book/${b.slug}/`, kind: b.work && b.status !== 'scan' ? 'typed' : 'scan', year: b.year, editions: hits.length };
    if (w.ia) return { ...w, href: `https://archive.org/details/${w.ia}`, kind: 'ia' };
    return { ...w, kind: 'none' };
  }) }));
  const all = authorsF.flatMap((a) => a.works);
  const n = (k) => all.filter((w) => w.kind === k).length;
  for (const a of authorsF) for (const w of a.works) if (w.kind === 'ia') IA_SEARCH.push({ t: w.title, b: a.name, y: w.note || '', k: 'original Bangla edition', en: a.en, au: a.life, h: w.href });
  const KIND = { typed: ['পূর্ণ পাঠ', 'Full text'], scan: ['স্ক্যান', 'Scan'], ia: ['Internet Archive ↗', 'Old scan'] };
  const item = (w) => w.kind === 'none'
    ? `<li class="fb-work fb-none"><span lang="bn">${esc(w.title)}</span> <span class="muted small">not yet free online</span></li>`
    : `<li class="fb-work fb-${w.kind}"><a href="${w.href}"${w.kind === 'ia' ? ' rel="noopener external"' : ''} lang="bn">${esc(w.title)}</a> <span class="fb-tag" lang="${w.kind === 'ia' ? 'en' : 'bn'}">${KIND[w.kind][0]}</span>${w.editions > 1 ? ` <span class="muted small">${w.editions} editions</span>` : ''}${w.note ? ` <span class="muted small">${esc(w.note)}</span>` : ''}</li>`;
  page('/famous-bangla-books/', layout({
    pathname: '/famous-bangla-books/',
    title: 'বিখ্যাত বাংলা বই: Famous Bangla books free to read | NIMONAS LIBRARY',
    desc: `${all.length - n('none')} famous Bangla books free to read: Rabindranath, Bankim, Sarat Chandra, Bibhutibhushan, Jibanananda, Begum Rokeya, Mir Mosharraf Hossain, Sukumar Ray and more, from Bangla Wikisource and old library scans.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Famous Bangla books', itemListElement: all.filter((w) => w.href).map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: w.kind === 'ia' ? w.href : SITE + w.href, name: w.title })) }],
    body: `<section class="hero fb-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · CURATED</p>
  <h1><span lang="bn">বিখ্যাত বাংলা বই</span> <small>Famous Bangla books</small></h1>
  <p class="lead" lang="bn">রবীন্দ্রনাথ, বঙ্কিম, শরৎচন্দ্র থেকে বেগম রোকেয়া, জীবনানন্দ ও সুকুমার রায়: বাংলা সাহিত্যের শ্রেষ্ঠ বইগুলো, বিনামূল্যে।</p>
  <p class="lead">${all.length - n('none')} of ${all.length} famous books by ${authorsF.length} great writers, free to read: <b>${n('typed')}</b> as full typed text, <b>${n('scan')}</b> as scans on Bangla Wikisource, and <b>${n('ia')}</b> as old library scans at Internet Archive.</p>
  <nav class="chips fb-nav" aria-label="Writers">${authorsF.map((a, i) => `<a class="chip" href="#w${i}" lang="bn">${esc(a.name)}</a>`).join('')}</nav>
</div></section>
<div class="wrap fb-main">
  ${adSlot('bangla')}
  <aside class="notice"><b>Why these are free.</b> Every writer here died in 1965 or earlier, so their books are in the public domain in Bangladesh and India (60 years after the author's death). Kazi Nazrul Islam (died 1976) is not listed: his works are protected until 2037.</aside>
  ${authorsF.map((a, i) => `<section id="w${i}" class="fb-author">
    <div class="sec-head"><h2><span lang="bn">${esc(a.name)}</span> <small class="muted">${esc(a.en)} · ${esc(a.life)}</small></h2></div>
    <ul class="plain fb-works">${a.works.map(item).join('')}</ul>
  </section>`).join('')}
  <p class="muted small">Matched against Bangla Wikisource (dump of ${esc(bnMeta.dump_date)}) and the Internet Archive catalogue, ${BUILT}. A book marked "not yet free online" has no public-domain copy we could find; volunteers at Bangla Wikisource add new books every month.</p>
</div>`,
  }));
}
write('data/archive-bn.json', JSON.stringify(IA_SEARCH));

// ---------- Articles & Essays (প্রবন্ধ ও নিবন্ধ), see scripts/lib/articles.mjs ----------
const ARTICLE_SEARCH = []; // NIMONAS lessons and official reading, added to the site search (data/articles.json)
{
  const pgAll = new Map([...pgBooks, ...longTail].map((b) => [String(b.source_id), b]));
  const bnById = new Map(bnBooks.map((b) => [b.slug, b]));
  const bad = [];
  const shelves = ARTICLE_SHELVES.map((sh) => ({ ...sh,
    en_items: sh.en_items.map((x) => { const rec = pgAll.get(String(x.pg)); if (!rec) bad.push('Gutenberg #' + x.pg); return { ...x, rec, href: rec ? (featuredPg.has(rec.source_id) ? `/book/${rec.slug}/` : `/ebook/${x.pg}/`) : '' }; }),
    bn_items: sh.bn_items.filter((x) => !heldBn.has('bn/' + x.slug)).map((x) => { const rec = bnById.get('bn/' + x.slug); if (!rec) bad.push('Bangla ' + x.slug); return { ...x, rec, href: rec ? `/book/${rec.slug}/` : '' }; }),
  }));
  if (bad.length) throw new Error('Articles: not in the catalogue: ' + bad.join(', '));
  const seen = new Set();
  for (const sh of shelves) for (const x of [...sh.en_items, ...sh.bn_items]) { if (seen.has(x.href)) throw new Error('Articles: listed twice: ' + x.href); seen.add(x.href); }
  const nEn = shelves.reduce((n, s) => n + s.en_items.length, 0), nBn = shelves.reduce((n, s) => n + s.bn_items.length, 0);
  const nLessons = NIMONAS_PATHS.reduce((n, p) => n + p.lessons.length, 0);
  const who = (rec) => (rec.agents.filter((a) => a.role === 'author').map((a) => a.name).join(', ') || rec.agents[0]?.name || 'Anonymous');
  const card = (x, bn) => `<article class="wc-card ar-card">
  <a class="wc-cover" href="${x.href}" tabindex="-1" aria-hidden="true">${cover(x.rec)}</a>
  <div class="wc-body">
    <h3><a href="${x.href}"${bn ? ' lang="bn"' : ''}>${esc(x.rec.title.split(':')[0])}</a></h3>
    <p class="wc-meta"${bn ? ' lang="bn"' : ''}>${esc(who(x.rec))}</p>
    ${bn ? `<p class="ar-note" lang="bn">${esc(x.bn)}</p><p class="ar-note2 muted small">${esc(x.en)}</p>` : `<p class="ar-note">${esc(x.en)}</p><p class="ar-note2 muted small" lang="bn">${esc(x.bn)}</p>`}
    <p class="wc-actions"><a class="btn-gold ar-read" href="${x.href}">${bn ? '<span lang="bn">পড়ুন</span>' : 'Read free'}</a></p>
  </div>
</article>`;
  for (const p of NIMONAS_PATHS) for (const l of p.lessons) ARTICLE_SEARCH.push({ ty: 'NIMONAS lesson', t: l.t, s: `${p.en} · ${p.bn} · free lesson at nimonas.net`, h: l.href, k: `${p.en} ${p.bn} shipping trade export import lesson course শিপিং বাণিজ্য` });
  for (const g of NIMONAS_GUIDES) ARTICLE_SEARCH.push({ ty: 'NIMONAS guide', t: g.en, s: `${g.bn} · free at nimonas.net`, h: g.href, k: `${g.bn} trade export import shipping বাণিজ্য` });
  for (const r of OFFICIAL_READING) ARTICLE_SEARCH.push({ ty: 'Official publication', t: r.t, s: `${r.by} · free official publication`, h: r.href, k: `${r.by} trade shipping finance economics report` });
  page('/articles/', layout({
    pathname: '/articles/',
    title: 'Articles & Essays: business, trade, shipping, literature | প্রবন্ধ ও নিবন্ধ | NIMONAS LIBRARY',
    desc: `${nEn + nBn} famous essays and knowledge-rich short books, free and copyright-free, in English and Bangla: business, economics and international trade, shipping and the sea, literature, Islamic thought, philosophy and science, plus ${nLessons} free trade and shipping lessons.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Articles & Essays', itemListElement: shelves.flatMap((s) => [...s.en_items, ...s.bn_items]).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + x.href, name: x.rec.title })) }],
    body: `<section class="hero wc-hero ar-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · CURATED</p>
  <p class="hero-bn" lang="bn">প্রবন্ধ ও নিবন্ধ: জ্ঞানে ভরা বিশ্বসেরা লেখা, বিনামূল্যে</p>
  <h1>Articles &amp; Essays</h1>
  <p class="lead">The world's most famous essays and short, knowledge-rich books on business, money, international trade, shipping, literature, Islamic thought, philosophy and science: <b>${nEn}</b> in English and <b>${nBn}</b> in Bangla, all free of copyright. For practical trade work, ${nLessons} free lessons on shipping, letters of credit and metals trading.</p>
  <nav class="chips wc-nav" aria-label="Topics">${shelves.map((s) => `<a class="chip" href="#${s.key}">${esc(s.en)} <b>${s.en_items.length + s.bn_items.length}</b></a>`).join('')}<a class="chip" href="#trade-school">Trade &amp; shipping school <b>${nLessons}</b></a><a class="chip" href="#official">Official reading <b>${OFFICIAL_READING.length}</b></a></nav>
</div></section>
<div class="wrap wc-main">
  ${adSlot('listing')}
  <aside class="notice wc-why"><b>Why these are free.</b> Every English text is from Project Gutenberg, by authors and translators who died before 1955. Every Bangla text is from Bangla Wikisource, which accepts only works that are in the public domain (in Bangladesh and India, 60 years after the writer's death) or freely licensed. The trade lessons are NIMONAS's own, and the official reading is published free by the organisations named. <span lang="bn">ইংরেজি লেখাগুলো প্রজেক্ট গুটেনবার্গের, বাংলা লেখাগুলো বাংলা উইকিসংকলনের: সবই কপিরাইটমুক্ত।</span></aside>
  ${shelves.map((s) => `<section id="${s.key}" class="wc-region ar-shelf">
    <div class="sec-head"><h2>${esc(s.en)} <span lang="bn" class="muted">${esc(s.bn)}</span></h2><span class="muted">${s.en_items.length + s.bn_items.length} titles</span></div>
    <p class="muted">${esc(s.blurb)}</p>
    <p class="muted" lang="bn">${esc(s.blurbBn)}</p>
    ${s.en_items.length ? `<h3 class="ar-sub">In English</h3><div class="wc-grid">${s.en_items.map((x) => card(x, false)).join('')}</div>` : ''}
    ${s.bn_items.length ? `<h3 class="ar-sub" lang="bn">বাংলায়</h3><div class="wc-grid">${s.bn_items.map((x) => card(x, true)).join('')}</div>` : ''}
    ${s.key === 'islamic' ? '<p class="small"><a href="/quran/">Quran: Arabic, Bangla and English →</a> · <a href="/islamic/hadith/">Hadith library →</a> · <a href="/islamic/tafsir/">Tafsir library →</a></p>' : ''}
  </section>`).join('')}
  <section id="trade-school" class="wc-region ar-school">
    <div class="sec-head"><h2>Trade &amp; shipping school <span lang="bn" class="muted">বাণিজ্য ও শিপিং স্কুল</span></h2><span class="muted">${nLessons} lessons</span></div>
    <p class="muted">Free, practical, step-by-step lessons by NIMONAS, our trade and freight site: from how sea freight works to reading a letter of credit and hedging metal prices. They open on nimonas.net.</p>
    <p class="muted" lang="bn">NIMONAS-এর নিজস্ব বিনামূল্যের ধাপে ধাপে পাঠ: সমুদ্রপথে মাল পাঠানো থেকে এলসি পড়া ও ধাতুর দামের ঝুঁকি সামলানো পর্যন্ত।</p>
    <div class="ar-paths">${NIMONAS_PATHS.map((p) => `<div class="ar-path"><h3><a href="${p.href}" rel="noopener external">${esc(p.en)} ↗</a></h3><p class="muted" lang="bn">${esc(p.bn)} · ${p.lessons.length} lessons</p><ol>${p.lessons.map((l) => `<li><a href="${l.href}" rel="noopener external">${esc(l.t)}</a></li>`).join('')}</ol></div>`).join('')}</div>
    <h3 class="ar-sub">Guides, tools and practice</h3>
    <ul class="ar-links">${NIMONAS_GUIDES.map((g) => `<li><a href="${g.href}" rel="noopener external">${esc(g.en)} ↗</a> <span class="muted small" lang="bn">${esc(g.bn)}</span></li>`).join('')}</ul>
  </section>
  <section id="official" class="wc-region">
    <div class="sec-head"><h2>Official reading <span lang="bn" class="muted">আন্তর্জাতিক সংস্থার বিনামূল্যের প্রকাশনা</span></h2><span class="muted">${OFFICIAL_READING.length} publications</span></div>
    <p class="muted">Rules, reports and textbooks published free by the WTO, UNCTAD, ICC, the World Bank, the IMF, Bangladesh Bank and others. These are free to read but belong to their publishers, so we link to them instead of copying them.</p>
    <ul class="ar-links">${OFFICIAL_READING.map((r) => `<li><a href="${r.href}" rel="noopener external">${esc(r.t)} ↗</a> <span class="muted small">${esc(r.by)}</span></li>`).join('')}</ul>
  </section>
  <p class="muted small">Every Gutenberg number and Bangla title was checked against our catalogue, ${BUILT}. More: <a href="/world-classics/">50 World Classics</a> · <a href="/famous-bangla-books/" lang="bn">বিখ্যাত বাংলা বই</a> · <a href="/free-books-online/">all free books</a>.</p>
</div>`,
  }));
}
// ---------- Free audiobooks (অডিওবই), see scripts/lib/audiobooks.mjs ----------
const abCover = (x, size = '') => `<div class="cover ab-cover ${size}" style="--h:${x.hue}" aria-hidden="true"${x.lang === 'bn' ? ' lang="bn"' : ''}>${x.lang === 'bn' ? '' : `<img alt="" ${size === 'lg' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-cover src="https://archive.org/services/img/${encodeURIComponent(x.id)}">`}<span class="cover-t">${esc(x.title.split(':')[0].slice(0, 60))}</span><span class="cover-a">${esc(x.author)}</span></div>`;
const abCard = (x) => `<a class="book-card ab-card" href="/audiobooks/${x.slug}/">${abCover(x)}<span class="bc-title"${x.lang === 'bn' ? ' lang="bn"' : ''}>${esc(x.title.split(':')[0])}</span><span class="bc-author"${x.lang === 'bn' ? ' lang="bn"' : ''}>${esc(x.author)}</span>${x.length ? `<span class="ab-len">🎧 ${x.length}</span>` : ''}</a>`;
const abShelfName = (k, lang = 'en') => { const s = AB_SHELVES.find((x) => x.key === k); return s[lang] || s.en; };
{
  const items = AUDIO.items;
  const byShelf = AB_SHELVES.map((s) => ({ ...s, items: items.filter((x) => x.shelf === s.key) })).filter((s) => s.items.length);
  const hours = Math.round(items.reduce((a, x) => a + x.secs, 0) / 3600);
  const nCh = items.reduce((a, x) => a + x.chapters.length, 0);
  for (const x of items) ARTICLE_SEARCH.push({ ty: 'Audiobook', t: x.title, s: `${x.author}${x.length ? ' · ' + x.length : ''} · free audiobook`, h: `/audiobooks/${x.slug}/`, k: `audiobook audio book listen অডিওবই অডিওবুক অডিও শুনুন ${x.author} ${x.title_en || ''} ${x.author_en || ''} ${x.lang === 'bn' ? 'bangla bengali audio golpo বাংলা অডিও গল্প ' + BN_TITLE_ALIASES.filter(([rx]) => x.chapters.some((c) => rx.test(c.t)) || rx.test(x.title)).map(([, w]) => w).join(' ') + ' ' + (x.keywords || '') : ''} ${abShelfName(x.shelf)} ${abShelfName(x.shelf, 'bn')} ${x.subjects.join(' ')} ${TITLE_ALIASES.filter(([rx]) => rx.test(x.title)).map(([, w]) => w).join(' ')}` });
  const WHY = `<aside class="notice wc-why"><b>Why these are free.</b> The English recordings are from <a href="https://librivox.org/" rel="noopener external">LibriVox</a>, whose volunteers read public-domain books aloud and give their recordings to the public domain; the Bangla recordings are by narrators who released them to the public domain. The audio is hosted free by the <a href="https://archive.org/details/librivoxaudio" rel="noopener external">Internet Archive</a> and plays straight from there. We list only books whose authors died in ${1965} or earlier (or ancient and classic authors), so the books are out of copyright in Bangladesh and India as well as the USA. <span lang="bn">সব রেকর্ডিং স্বেচ্ছাসেবকদের পড়া, কপিরাইটমুক্ত বই থেকে; শুনতে কোনো টাকা লাগে না।</span></aside>`;
  // Bangla: LibriVox has no Bangla recordings, so we point to YouTube searches, only for public-domain classics
  // (authors who died in 1965 or earlier). Modern writers such as Humayun Ahmed are under copyright: no links.
  const ytQ = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  const YT_BN = `<section id="bangla-youtube" class="wc-region yt-bn">
    <div class="sec-head"><h2><span lang="bn">ইউটিউবে আরও বাংলা অডিওবুক</span> <small>More Bangla audiobooks on YouTube</small></h2><span class="muted">public-domain classics</span></div>
    <p class="muted" lang="bn">কপিরাইটমুক্ত বিখ্যাত বাংলা বইয়ের পাঠ ইউটিউবে অনেকে করেছেন। নিচের প্রতিটি বোতাম ইউটিউবে সেই বইয়ের অডিও খোঁজে; পাঠগুলো অন্যদের তৈরি, আমরা প্রতিটি যাচাই করিনি। পড়তে চাইলে বইয়ের নামে চাপুন।</p>
    <div class="yt-authors">${FAMOUS_BANGLA.filter((a) => a.works.length >= 2).slice(0, 14).map((a) => `<div class="yt-author"><h3><span lang="bn">${esc(a.name)}</span> <small class="muted">${esc(a.en.replace(/ \(.*\)$/, ''))}</small></h3>
      <ul>${a.works.slice(0, 5).map((w) => `<li><span lang="bn">${esc(w.title)}</span> <a class="yt-link" href="${ytQ(`${w.title} ${a.name} অডিও গল্প`)}" rel="noopener external nofollow" target="_blank" aria-label="${esc(w.title)}: YouTube">▶ YouTube</a></li>`).join('')}</ul></div>`).join('')}</div>
    <p class="muted small">Why no Humayun Ahmed, Sunil Gangopadhyay or other modern writers? Their books are still under copyright, and most readings of them on YouTube were made without permission, so we do not link them. <a href="/famous-bangla-books/">Read the famous Bangla classics here ›</a></p>
  </section>`;
  page('/audiobooks/', layout({
    pathname: '/audiobooks/',
    title: `Free Audiobooks: ${items.length} famous books to listen to | অডিওবুক | NIMONAS LIBRARY`,
    desc: `Listen free to ${items.length} of the world's most famous audiobooks, about ${num(hours)} hours: Sherlock Holmes, Pride and Prejudice, Moby Dick, The Art of War, Meditations, The Wealth of Nations and more. Public-domain LibriVox recordings, no sign-up.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Free Audiobooks', itemListElement: items.slice(0, 100).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/audiobooks/${x.slug}/`, name: x.title })) }],
    scripts: ['audiobook.js'],
    body: `<section class="hero wc-hero ab-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · LISTEN</p>
  <p class="ab-display" lang="bn"><span>অডিওবুক</span> <em>শুনুন, বিনামূল্যে</em></p>
  <p class="ab-invite" lang="bn">বিশ্বের প্রিয় বইগুলো, যত্নে পড়া কণ্ঠে। চায়ের কাপ হাতে, পথে যেতে যেতে, কিংবা ঘুমের আগে: যখন খুশি শুনুন।</p>
  <h1>Free Audiobooks</h1>
  <p class="lead"><b>${items.length}</b> of the world's most-loved books, read aloud: <b>${num(hours)}</b> hours in <b>${num(nCh)}</b> chapters. Press play: no sign-up, no app, no cost. We remember where you stopped.</p>
  <nav class="chips wc-nav" aria-label="Shelves">${byShelf.map((s) => `<a class="chip" href="#${s.key}">${esc(s.en)} <b>${s.items.length}</b></a>`).join('')}</nav>
  <p class="ab-continue" data-ab-continue hidden></p>
</div></section>
<div class="wrap wc-main">
  ${adSlot('listing')}
  ${WHY}
  ${byShelf.map((s) => `<section id="${s.key}" class="wc-region ab-shelf">
    <div class="sec-head"><h2>${esc(s.en)} <span lang="bn" class="muted">${esc(s.bn)}</span></h2><span class="muted">${s.items.length} audiobooks</span></div>
    <div class="ab-grid">${s.items.slice(0, 12).map(abCard).join('')}</div>
    ${s.items.length > 12 ? `<details class="ab-more"><summary>Show all ${s.items.length} · <span lang="bn">সব দেখুন</span></summary><div class="ab-grid">${s.items.slice(12).map(abCard).join('')}</div></details>` : ''}
  </section>${s.key === 'bangla' ? YT_BN : ''}`).join('')}
  <p class="muted small">List of recordings from the Internet Archive's LibriVox collection, ${esc(AUDIO.fetched_at.slice(0, 10))}, ordered by how often each was listened to.</p>
</div>`,
  }));
  for (const x of items) {
    const pathname = `/audiobooks/${x.slug}/`;
    const book = bookForAudio.get(x.id);
    const more = items.filter((y) => y.shelf === x.shelf && y !== x).slice(0, 8);
    const src = (c) => `https://archive.org/download/${encodeURIComponent(x.id)}/${encodeURIComponent(c.f)}`;
    page(pathname, layout({
      pathname,
      title: `${x.title}${x.title_en ? ' (' + x.title_en.split(' (')[0] + ')' : ''} by ${x.author_en || x.author}: free ${x.lang === 'bn' ? 'Bangla ' : ''}audiobook${x.length ? ' (' + x.length + ')' : ''} | NIMONAS LIBRARY`,
      desc: `Listen free to ${x.title} by ${x.author}${x.reader ? ', read by ' + x.reader : ''}: ${x.chapters.length} chapters${x.length ? ', ' + x.length : ''}. ${x.lang === 'bn' ? 'Public-domain Bangla recording' : 'Public-domain LibriVox recording'}, plays in your browser.`.slice(0, 300),
      jsonld: [
        { '@context': 'https://schema.org', '@type': 'Audiobook', name: x.title, url: SITE + pathname, author: { '@type': 'Person', name: x.author }, ...(x.reader && !/volunteers/i.test(x.reader) ? { readBy: { '@type': 'Person', name: x.reader } } : {}), inLanguage: x.lang || 'en', duration: x.secs ? `PT${Math.floor(x.secs / 3600)}H${Math.round((x.secs % 3600) / 60)}M` : undefined, isAccessibleForFree: true, license: 'https://creativecommons.org/publicdomain/mark/1.0/', image: `https://archive.org/services/img/${x.id}` },
        crumbLD([['Home', '/'], ['Audiobooks', '/audiobooks/'], [x.title, null]]),
      ],
      scripts: ['audiobook.js'],
      body: `<div class="wrap">
${crumbs([['Home', '/'], ['Audiobooks', '/audiobooks/'], [abShelfName(x.shelf), `/audiobooks/#${x.shelf}`], [x.title, null]])}
<article class="book-detail ab-detail">
  <div class="bd-cover">${abCover(x, 'lg')}${adSlot('sidebar')}</div>
  <div class="bd-main">
    <p class="eyebrow ab-eyebrow">🎧 Free audiobook · <span lang="bn">অডিওবুক</span></p>
    <h1${x.lang === 'bn' ? ' lang="bn"' : ''}>${esc(x.title)}</h1>${x.title_en ? `\n    <p class="muted">${esc(x.title_en)}</p>` : ''}
    <p class="bd-authors"${x.lang === 'bn' ? ' lang="bn"' : ''}>${esc(x.author)}${x.author_en ? ` <span class="muted">· ${esc(x.author_en)}</span>` : x.died ? ` <span class="muted">(died ${x.died})</span>` : ''}</p>
    <p class="ab-facts">${x.reader ? `Read by <b>${esc(x.reader)}</b> · ` : ''}${x.chapters.length} chapter${x.chapters.length > 1 ? 's' : ''}${x.length ? ` · ${x.length}` : ''}</p>
    <div class="ab-player" data-ab="${esc(x.id)}" data-title="${esc(x.title)}" data-slug="${x.slug}">
      <p class="ab-now"><span class="muted small">Now playing</span> <b data-ab-now>${esc(x.chapters[0].t)}</b></p>
      <audio controls preload="none" src="${src(x.chapters[0])}" data-ab-audio></audio>
      <div class="ab-ctl">
        <button type="button" class="btn-ghost" data-ab-prev aria-label="Previous chapter">⏮ Prev</button>
        <button type="button" class="btn-ghost" data-ab-back aria-label="Back 15 seconds">↺ 15s</button>
        <button type="button" class="btn-ghost" data-ab-fwd aria-label="Forward 30 seconds">30s ↻</button>
        <button type="button" class="btn-ghost" data-ab-next aria-label="Next chapter">Next ⏭</button>
        <label class="ab-speed">Speed <select data-ab-speed>${[0.75, 1, 1.25, 1.5, 1.75, 2].map((v) => `<option value="${v}"${v === 1 ? ' selected' : ''}>${v}×</option>`).join('')}</select></label>
        <label class="ab-speed">Sleep <select data-ab-sleep><option value="0">Off</option><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option><option value="-1">End of chapter</option></select></label>
      </div>
      <ol class="ab-chapters">${x.chapters.map((c, i) => `<li><button type="button" data-ab-ch="${i}" data-src="${src(c)}"><span class="ab-n">${i + 1}</span><span class="ab-t">${esc(c.t)}</span>${c.s ? `<span class="ab-d">${clock(c.s)}</span>` : ''}</button></li>`).join('')}</ol>
    </div>
    <div class="bd-actions">
      ${book ? `<a class="btn-gold" href="/book/${book.slug}/">READ THE BOOK<small>free e-book, EPUB &amp; Kindle</small></a>` : `<a class="btn-outline" href="/search/?q=${encodeURIComponent(x.title.split(':')[0])}">FIND THE BOOK<small>search the library</small></a>`}
      <a class="btn-ghost" href="https://archive.org/details/${encodeURIComponent(x.id)}" rel="noopener external">DOWNLOAD MP3<small>Internet Archive</small></a>
      ${x.librivox ? `<a class="btn-ghost" href="${esc(x.librivox)}" rel="noopener external">LIBRIVOX PAGE<small>readers &amp; credits</small></a>` : ''}
      <button type="button" class="btn-ghost" data-save="ab:${esc(x.id)}" data-title="${esc(x.title)}" data-href="/audiobooks/${x.slug}/">☆ Save to My Library</button>
    </div>
    ${x.about ? `<section class="ab-about"><h2>About this book</h2><p>${esc(x.about)}${x.about.length >= 600 ? '…' : ''}</p></section>` : ''}
    <dl class="meta">
      <dt>Shelf</dt><dd><a href="/audiobooks/#${x.shelf}">${esc(abShelfName(x.shelf))}</a> <span lang="bn" class="muted">(${esc(abShelfName(x.shelf, 'bn'))})</span></dd>
      ${x.subjects.length ? `<dt>Subjects</dt><dd>${x.subjects.map(esc).join(', ')}</dd>` : ''}
      <dt>Language</dt><dd>${x.lang === 'bn' ? 'Bangla <span lang="bn">(বাংলা)</span>' : x.lang === 'ar' ? 'Arabic <span lang="ar">(العربية)</span>' : 'English'}</dd>
      <dt>Rights</dt><dd>${x.rights ? esc(x.rights) : `<b>Public domain.</b> LibriVox recordings are dedicated to the public domain by their readers. The author ${x.died ? `died in ${x.died}` : 'is an ancient or classic author'}, so the book itself is out of copyright.`}</dd>
      <dt>Source</dt><dd><a href="https://archive.org/details/${encodeURIComponent(x.id)}" rel="noopener">Internet Archive: ${esc(x.id)}</a>. Audio streams from archive.org; NIMONAS does not host it.</dd>
    </dl>
  </div>
</article>
${more.length ? `<section><h2>More ${esc(abShelfName(x.shelf))}</h2><div class="shelf">${more.map(abCard).join('')}</div></section>` : ''}
</div>`,
    }));
  }
}
// ---------- Great minds: Sufi & Muslim Masters, Nobel laureates, Mind & Self (scripts/lib/great-minds.mjs) ----------
{
  const pgAll = new Map([...pgBooks, ...longTail].map((b) => [String(b.source_id), b]));
  const abById = new Map(AUDIO.items.map((x) => [x.id, x]));
  const ytQ = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  const resolve = (it, where) => {
    const ab = it.ab ? abById.get(it.ab) : null;
    if (it.ab && !ab) console.warn(`${where}: audiobook not listed: ${it.ab}`);
    if (it.pg) {
      const rec = pgAll.get(String(it.pg));
      if (!rec) throw new Error(`${where}: Gutenberg number not in the catalogue (or left out by the content policy): ${it.pg} ${it.t}`);
      return { ...it, rec, ab, href: featuredPg.has(rec.source_id) ? `/book/${rec.slug}/` : `/ebook/${it.pg}/`, kind: 'read' };
    }
    if (it.ia) return { ...it, ab, href: `https://archive.org/details/${it.ia}`, kind: 'ia' };
    if (it.url) return { ...it, ab, href: it.url, kind: 'ext' };
    if (ab) return { ...it, ab, href: `/audiobooks/${ab.slug}/`, kind: 'audio' };
    throw new Error(`${where}: nothing to link for ${it.t}`);
  };
  const gmCover = (x) => x.rec ? cover(x.rec) : x.kind === 'ia'
    ? `<div class="cover" style="--h:${[...x.ia].reduce((a, c) => a + c.charCodeAt(0), 0) % 360}" aria-hidden="true"><img alt="" loading="lazy" decoding="async" data-cover src="https://archive.org/services/img/${encodeURIComponent(x.ia)}"><span class="cover-t">${esc(x.t.slice(0, 60))}</span></div>`
    : x.kind === 'ext' ? `<div class="cover" style="--h:${[...x.t].reduce((a, c) => a + c.charCodeAt(0), 0) % 360}" aria-hidden="true"><span class="cover-t">${esc(x.t.slice(0, 60))}</span><span class="cover-a">${esc(x.coverBy || '')}</span></div>` : abCover(x.ab);
  const card = (x) => `<article class="wc-card gm-card">
  <a class="wc-cover" href="${x.href}" tabindex="-1" aria-hidden="true"${x.kind === 'ia' || x.kind === 'ext' ? ' rel="noopener external"' : ''}>${gmCover(x)}</a>
  <div class="wc-body">
    <h3><a href="${x.href}"${x.kind === 'ia' || x.kind === 'ext' ? ' rel="noopener external"' : ''}>${esc(x.t)}</a></h3>
    <p class="wc-bn" lang="bn">${esc(x.bn)}</p>
    ${x.by ? `<p class="wc-meta">${esc(x.by)}</p>` : ''}
    ${x.why ? `<p class="small">${esc(x.why)}</p>` : ''}
    <p class="wc-actions">${x.kind === 'audio' ? '' : `<a class="btn-gold" href="${x.href}"${x.kind === 'ia' || x.kind === 'ext' ? ' rel="noopener external"' : ''}>${x.kind === 'ia' ? 'Read the scan ↗' : x.kind === 'ext' ? 'Read free ↗' : 'Read free'}</a>`}${x.ab ? ` <a class="btn-listen" href="/audiobooks/${x.ab.slug}/">🎧 Listen${x.ab.length ? ` <span class="muted">${esc(x.ab.length)}</span>` : ''}</a>` : ''}</p>
  </div>
</article>`;
  for (const C of GREAT_MINDS) {
    const secs = C.sections.map((s) => ({ ...s, items: s.items.map((it) => resolve(it, C.path)) }));
    const all = secs.flatMap((s) => s.items);
    const nAudio = all.filter((x) => x.ab).length;
    for (const x of all) ARTICLE_SEARCH.push({ ty: 'Reading room', t: x.t, s: `${x.by || secs.find((s) => s.items.includes(x)).h} · ${C.h1.split(':')[0]}`, h: x.href.startsWith('http') ? C.path : x.href, k: `${x.bn} ${C.bn} ${x.why || ''}` });
    const others = GREAT_MINDS.filter((o) => o !== C);
    page(C.path, layout({
      pathname: C.path,
      title: C.title,
      desc: C.desc,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: C.h1, itemListElement: all.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: x.href.startsWith('http') ? x.href : SITE + x.href, name: x.t })) }],
      body: `<section class="hero wc-hero gm-hero"><div class="wrap">
  <p class="eyebrow">${esc(C.eyebrow)}</p>
  <p class="hero-bn" lang="bn">${esc(C.bn)}</p>
  <h1>${esc(C.h1)}</h1>
  <p class="lead">${esc(C.lead)} <span class="muted">${all.length} books${nAudio ? ` · ${nAudio} with audiobooks` : ''}.</span></p>
  <p class="lead" lang="bn">${esc(C.leadBn)}</p>
  ${C.needs ? `<nav class="gm-needs" aria-label="What do you need today?"><p class="gm-needs-q">What do you need today? <span lang="bn">আজ আপনার কী দরকার?</span></p>${C.needs.map(([id, ic, en, bn]) => `<a href="#${id}"><span aria-hidden="true">${ic}</span><b>${esc(en)}</b><small lang="bn">${esc(bn)}</small></a>`).join('')}</nav>`
        : `<nav class="chips wc-nav" aria-label="Contents">${secs.map((s) => `<a class="chip" href="#${s.id}">${s.year ? `<b>${s.year}</b> ` : ''}${esc(s.h.split(' and ')[0].split(',')[0])}</a>`).join('')}</nav>`}
</div></section>
<div class="wrap wc-main">
  ${adSlot('listing')}
  <aside class="notice">${C.notice}</aside>
  ${secs.map((s) => `<section id="${s.id}" class="wc-region gm-sec">
    <div class="sec-head gm-head"><div><h2>${esc(s.h)} <span lang="bn" class="muted">${esc(s.bn)}</span></h2>
      <p class="muted small">${s.life ? esc(s.life) + ' · ' : ''}${esc(s.about || '')}${s.aboutBn ? ` <span lang="bn">${esc(s.aboutBn)}</span>` : ''}</p></div>
      ${s.yt ? `<a class="yt-link" href="${ytQ(s.yt)}" rel="noopener external nofollow" target="_blank">▶ YouTube</a>` : ''}</div>
    <div class="wc-grid">${s.items.map(card).join('')}</div>
  </section>`).join('')}
  <p class="muted small">"▶ YouTube" opens a YouTube search for readings and talks by others; we have not checked every video. Books marked "Read the scan" open the original printed edition at the Internet Archive. Checked ${BUILT}.</p>
  <p class="muted small">More reading rooms: ${others.map((o) => `<a href="${o.path}">${esc(o.h1.split(':')[0].split(',')[0])}</a>`).join(' · ')} · <a href="/modern-classics/">Modern Classics</a> · <a href="/world-classics/">50 World Classics</a> · <a href="/audiobooks/">Audiobooks</a></p>
</div>`,
    }));
  }
}

write('data/articles.json', JSON.stringify(ARTICLE_SEARCH));

// ---------- Bangla magazines, newspapers and multi-volume series (Bangla Wikisource) ----------
const PERIODICALS = bnMeta.periodicals || [];
const PERIODICAL_ISSUES = PERIODICALS.reduce((n, x) => n + x.issues.length, 0);
const yearsOf = (x) => { const y = x.issues.map((i) => i.year).filter(Boolean).sort(); return y.length ? (y[0] === y[y.length - 1] ? y[0] : `${y[0]}–${y[y.length - 1]}`) : ''; };
page('/magazines/', layout({
  pathname: '/magazines/', title: 'Bangla magazines, newspapers & series | বাংলা পত্রপত্রিকা | NIMONAS LIBRARY',
  desc: `${PERIODICAL_ISSUES.toLocaleString('en')} scanned issues of ${PERIODICALS.length} Bangla magazines, newspapers and multi-volume series on Bangla Wikisource, including Prabasi, Sabuj Patra, Tattvabodhini Patrika and the Bangladesh Liberation War documents.`,
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Magazines & newspapers', null]])}
<h1><span lang="bn">বাংলা পত্রপত্রিকা</span> <small>Magazines, newspapers &amp; series</small></h1>
<p class="lead">${PERIODICAL_ISSUES.toLocaleString('en')} scanned issues of ${PERIODICALS.length} Bangla periodicals and multi-volume series, read free at Bangla Wikisource. Each issue opens the scan (or the typed text, where volunteers have finished it) on Wikisource.</p>
${adSlot('bangla')}
<div class="col-grid">${PERIODICALS.map((x) => `<a class="col-card" href="/magazines/${x.slug}/"><h2 lang="bn">${esc(x.title)}</h2><p>${yearsOf(x) ? esc(yearsOf(x)) : '&nbsp;'}</p><span>${x.issues.length.toLocaleString('en')} ${x.issues.length === 1 ? 'issue' : 'issues'}</span></a>`).join('')}</div>
<p class="muted small">From the Bangla Wikisource dump of ${esc(bnMeta.dump_date)}. Bangla Wikisource accepts only public-domain or freely licensed material; the licence of each scan is on its file page there.</p></div>`,
}));
const issueList = (x, list) => `<ul class="plain issues">${list.map((i) => `<li><a href="${i.work ? wsUrl(i.work) : wsUrl(i.index)}" rel="noopener external" lang="bn">${esc(i.label.startsWith(x.title + ' - ') && x.issues.length > 300 ? i.label.slice(x.title.length + 3) : i.label)}</a> <span class="muted small">${i.work ? 'typed text' : esc(STATUS_BN[i.status] || 'scan')}</span></li>`).join('')}</ul>`;
const magFoot = `<p class="muted small">From the Bangla Wikisource dump of ${esc(bnMeta.dump_date)}. Licences are recorded on each scan's file page at Wikisource; we link to them and do not rehost anything.</p>`;
for (const x of PERIODICALS) {
  const byYear = new Map();
  for (const i of x.issues) { const k = i.year || 'undated'; if (!byYear.has(k)) byYear.set(k, []); byYear.get(k).push(i); }
  const big = x.issues.length > 300;
  const yLabel = (y) => (y === 'undated' ? 'Year not recorded' : y);
  page(`/magazines/${x.slug}/`, layout({
    pathname: `/magazines/${x.slug}/`, title: `${x.title}: ${x.issues.length} issues free to read | বাংলা পত্রপত্রিকা | NIMONAS LIBRARY`,
    desc: `${x.title}${yearsOf(x) ? ' (' + yearsOf(x) + ')' : ''}: ${x.issues.length} scanned issues, free to read on Bangla Wikisource.`,
    body: `<div class="wrap narrow">${crumbs([['Home', '/'], ['Magazines & newspapers', '/magazines/'], [x.title, null]])}
<h1 lang="bn">${esc(x.title)}</h1>
<p class="lead">${x.issues.length.toLocaleString('en')} ${x.issues.length === 1 ? 'issue' : 'issues'}${yearsOf(x) ? `, ${esc(yearsOf(x))}` : ''}. Read free at Bangla Wikisource.</p>
${big ? `<div class="chips">${[...byYear.entries()].map(([y, l]) => `<a class="chip" href="/magazines/${x.slug}/${y}/">${esc(yLabel(y))} <b>${l.length}</b></a>`).join('')}</div>`
    : [...byYear.entries()].map(([y, list]) => `<h2>${esc(yLabel(y))} <small class="muted">${list.length}</small></h2>${issueList(x, list)}`).join('')}
${magFoot}</div>`,
  }));
  if (big) for (const [y, list] of byYear) {
    page(`/magazines/${x.slug}/${y}/`, layout({
      pathname: `/magazines/${x.slug}/${y}/`, title: `${x.title}, ${yLabel(y)}: ${list.length} issues | NIMONAS LIBRARY`,
      desc: `${list.length} scanned issues of ${x.title} from ${yLabel(y)}, free to read on Bangla Wikisource.`,
      body: `<div class="wrap narrow">${crumbs([['Home', '/'], ['Magazines & newspapers', '/magazines/'], [x.title, `/magazines/${x.slug}/`], [yLabel(y), null]])}
<h1><span lang="bn">${esc(x.title)}</span> <small>${esc(yLabel(y))}</small></h1>
${issueList(x, list)}${magFoot}</div>`,
    }));
  }
}

page('/free-books-online/', layout({
  pathname: '/free-books-online/', title: 'Free Books Online: legal sites to read & download | অনলাইনে ফ্রি বই | NIMONAS LIBRARY',
  desc: 'Where to read and download free books legally: Project Gutenberg, Standard Ebooks, Bangla Wikisource, Internet Archive, Open Library, LibriVox audiobooks and more. Search them all from one page.',
  scripts: ['free-sites.js'],
  jsonld: [crumbLD([['Home', '/'], ['Free Books Online', null]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Legal free-book websites', itemListElement: FREE_SITES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: x.url })) }],
  body: `<div class="wrap">${crumbs([['Home', '/'], ['Free Books Online', null]])}
<h1>Free Books Online <small lang="bn">অনলাইনে ফ্রি বই</small></h1>
<p class="lead">The best places on the web to read and download books for free, legally. Search our own library first, or search all of these sites at once.</p>
<form class="big-search" data-free-search role="search" aria-label="Search free books"><label class="sr" for="fq">Title or author</label><input id="fq" name="q" type="search" placeholder="Title or author, e.g. Gitanjali, গীতাঞ্জলি, Sherlock Holmes" required><button class="btn-gold">Search</button></form>
<div data-free-results aria-live="polite"></div>
<div class="dir-grid">${FREE_SITES.map((x) => `<article class="dir-card"><h2>${esc(x.name)}</h2><p>${esc(x.what)}</p><p class="muted small"><b>Languages:</b> ${esc(x.lang)}<br><b>Terms:</b> ${esc(x.terms)}</p><p><a href="${x.url}" rel="noopener external">${esc(x.url.replace(/^https:\/\//, '').replace(/\/$/, ''))} ↗</a></p></article>`).join('')}</div>
<p class="muted small">We list only sites that offer books legally: public-domain works, open licences, or lending by libraries. We do not link to sites that share copyrighted books without permission. Know a good legal site? <a href="/about/report/">Suggest it</a>.</p>
<script type="application/json" id="free-sites-data">${JSON.stringify(FREE_SITES.filter((x) => x.search).map((x) => ({ name: x.name, tpl: x.search('{q}') }))).replace(/</g, '\\u003c')}</script></div>`,
}));
page('/about/', layout({
  pathname: '/about/', title: 'About NIMONAS LIBRARY', desc: 'Our mission, principles and how the library works.',
  body: `<div class="wrap narrow prose">${crumbs([['Home', '/'], ['About', null]])}<h1>About NIMONAS LIBRARY</h1>
<p class="lead">Knowledge should not be unnecessarily difficult to find.</p>
<h2>Principles</h2><ul>
<li><b>Legitimate access only.</b> A download is offered only where public-domain status, an open licence or the publisher's permission allows it. Material that is free to read but not to redistribute is linked at its original source. We never bypass paywalls, DRM or access controls.</li>
<li><b>No invented content.</b> We never invent books, links, download counts, ratings or reviews. Every count on this site is measured from the catalogue.</li>
<li><b>Quranic integrity.</b> The Arabic text comes from the King Fahd Complex edition, is checked against an independent transcription on every build, and is never machine-generated or edited. Translations are named by translator, version and publisher, and kept separate from commentary.</li>
<li><b>Privacy.</b> You can browse, read and download without an account. Accounts exist only to sync your bookmarks and progress.</li></ul>
<h2>What is in the library today</h2><ul>
<li>${pgBooks.length.toLocaleString('en')} e-books from Project Gutenberg: the ${popularity.counts ? 'most-downloaded English titles (by Project Gutenberg\'s published 30-day download counts, ' + esc(popularity.fetched) + ')' : 'selected titles'}, books on Bengal and Bangla literature in English, and the first 1,254 e-book numbers. Each has EPUB, Kindle and plain-text editions linked at gutenberg.org.</li>
<li>${bnBooks.length.toLocaleString('en')} Bangla book editions from Bangla Wikisource (dump of ${esc(bnMeta.dump_date)}), by ${new Set(bnBooks.flatMap((b) => b.agents.map((a) => a.slug))).size.toLocaleString('en')} writers, translators and editors; ${bnBooks.filter((b) => b.work).length} with full typed text, ${bnBooks.filter((b) => b.agents.some((a) => a.role === 'translator')).length} translations into Bangla. Plus <a href="/magazines/">${PERIODICAL_ISSUES.toLocaleString('en')} issues of ${PERIODICALS.length} Bangla magazines, newspapers and series</a>, linked for reading at Wikisource.</li>
<li>The rest of Project Gutenberg's English catalogue, ${longTail.length.toLocaleString('en')} more e-books, each with its own page and the same EPUB, Kindle and text links. ${TOTAL.toLocaleString('en')} books in total.</li>
<li>${authors.size.toLocaleString('en')} people in the featured catalogue.</li>
<li>The complete Quran: 114 surahs, 6,236 ayahs, with Bengali and English translations and streamed recitation from ${RECITERS.length} reciters.</li>
<li>Directories of ${HADITH_COLLECTIONS.length} hadith collections and ${TAFSIR_WORKS.length} tafsir works, linked to established free editions.</li></ul>
<p><a href="/about/sources/">Sources &amp; licences →</a></p></div>`,
}));
// ---------- Content policy (বিষয়বস্তুর নীতি) ----------
{
  const uniq = [...new Map(BLOCKED.map((x) => [x.origin + ':' + x.id, x])).values()];
  const group = (x) => {
    const r = x.reason.toLowerCase();
    if (/^the bible/.test(r)) return 'bible';
    if (/erotic|erotica|flagell|fanny|kama|perfumed|ananga/.test(r + ' ' + x.title.toLowerCase())) return 'erotica';
    if (/wine|cocktail|liquor|brew|drink|bartend|champagne|beer|alcohol/.test(r + ' ' + x.title.toLowerCase())) return 'alcohol';
    if (/occult|theosoph|spiritual|medium|satan|fortune|palmist|divination|astrolog|horoscope|tarot|necromancy|hermet|blavatsky|black magic|devil/.test(r + ' ' + x.title.toLowerCase())) return 'occult';
    if (/islam|quran|prophet|muslim|missionar|zwemer|saracen|mohammed|caliphate|yavana|dante|bahai|babism|abdu|nation of islam|burton|stoddard/.test(r)) return 'islam';
    return 'religion';
  };
  const n = { islam: 0, bible: 0, religion: 0, erotica: 0, occult: 0, alcohol: 0 };
  for (const x of uniq) n[group(x)]++;
  const ROWS = [
    ['islam', 'Works written to attack or belittle Islam, the Quran or the Prophet Muhammad ﷺ', 'ইসলাম, কুরআন বা নবী মুহাম্মদ (সা.)-কে আক্রমণ বা ছোট করার উদ্দেশ্যে লেখা বই', 'Missionary polemics aimed at Muslims, mocking or "debunking" lives of the Prophet, novels that portray him as a character, hostile histories, Quran translations whose prefaces call the Quran a forgery, Dante\'s Inferno (which degrades the Prophet), and Bangla works that insult Muslims.'],
    ['bible', 'The Bible', 'বাইবেল', 'Bible editions in every translation, Bible-story books, and commentaries and sermons on the Bible, in English and Bangla. Literature that only takes its story from the Bible (for example Paradise Lost and Ben-Hur) stays, as do science and history books.'],
    ['religion', 'Atheist and anti-religion polemics', 'নাস্তিকতা ও ধর্মবিরোধী প্রচারণামূলক বই', 'Books written to attack belief in God or to mock religion.'],
    ['erotica', 'Erotica', 'অশ্লীল সাহিত্য', 'Erotic fiction and erotic literature.'],
    ['occult', 'Occult, magic, astrology and fortune-telling manuals', 'জাদুবিদ্যা, জ্যোতিষ ও ভাগ্য গণনার বই', 'How-to books for practices Islam forbids. Critical studies of superstition (for example Mackay\'s "Extraordinary Popular Delusions") stay.'],
    ['alcohol', 'Books that promote alcohol', 'মদ্যপান প্রচারকারী বই', 'Wine-making, brewing and cocktail books.'],
  ];
  page('/about/content-policy/', layout({
    pathname: '/about/content-policy/',
    title: 'Content policy: a library that respects Islam | বিষয়বস্তুর নীতি | NIMONAS LIBRARY',
    desc: 'NIMONAS LIBRARY is an ocean of free knowledge that respects Islam. What we leave out and why: works attacking Islam or the Prophet, anti-religion polemics, erotica, occult manuals and books promoting alcohol.',
    body: `<div class="wrap prose">${crumbs([['Home', '/'], ['About', '/about/'], ['Content policy', null]])}
<h1>Content policy <small lang="bn">বিষয়বস্তুর নীতি</small></h1>
<p class="lead">NIMONAS LIBRARY is meant to be an ocean of knowledge: science, history, literature, business, philosophy and the great books of every civilisation, free for everyone. It is also a library that respects Islam. Scholarship about Islam by non-Muslim writers stays when it is respectful history, art, travel or philosophy. The literature of other faiths stays, for study, but not the Bible itself. We leave out only the kinds of work below.</p>
<p class="lead" lang="bn">নিমোনাস লাইব্রেরি জ্ঞানের সাগর: বিজ্ঞান, ইতিহাস, সাহিত্য, ব্যবসা, দর্শন ও সব সভ্যতার শ্রেষ্ঠ বই, সবার জন্য বিনামূল্যে। একই সঙ্গে এটি ইসলামের প্রতি শ্রদ্ধাশীল একটি লাইব্রেরি। নিচের ধরনের বই আমরা রাখি না।</p>
<table class="table policy-table"><thead><tr><th>Left out</th><th>Titles</th></tr></thead><tbody>
${ROWS.map(([k, en, bnT, note]) => `<tr><td><b>${esc(en)}</b><br><span lang="bn">${esc(bnT)}</span><br><span class="muted small">${esc(note)}</span></td><td class="num">${n[k]}</td></tr>`).join('')}
</tbody><tfoot><tr><td><b>Total</b></td><td class="num">${uniq.length}</td></tr></tfoot></table>
<p>These titles do not appear on any page, shelf, search result, audiobook list or data file, and the online reader will not open them. Every rule is written out in the site's source code (<code>scripts/lib/content-policy.mjs</code>) and checked by hand for books about Islam.</p>
<p>The same rules apply to <a href="/advertise/#halal">advertising</a>: only halal advertising is accepted.</p>
<p><b>Found something that should not be here, or a good book we left out by mistake?</b> <a href="/about/report/">Tell us</a> and we will review it. <span lang="bn">ভুল কিছু চোখে পড়লে <a href="/about/report/">জানান</a>।</span></p>
<p class="muted small">Checked ${BUILT} across ${num(TOTAL)} books and ${AUDIO.items.length} audiobooks.</p>
</div>`,
  }));
}
// ---------- Copyright and rights (/about/rights/), see scripts/lib/rights.mjs ----------
{
  const heldAll = [...new Map(HELD.map((x) => [x.origin + ':' + x.id, x])).values()];
  const held = heldAll.filter((x) => x.freeFrom);
  const checking = heldAll.filter((x) => x.unverified);
  const years = [...new Set(held.map((x) => x.freeFrom))].sort((a, b) => a - b);
  const soon = years.slice(0, 6);
  const later = held.filter((x) => x.freeFrom > soon[soon.length - 1]).length;
  const byYear = (y) => held.filter((x) => x.freeFrom === y).sort((a, b) => b.pop - a.pop);
  const famous = (y) => { const seen = new Set(); return byYear(y).filter((x) => !/\bsex|erotic|venus|wine\b|occult|magic/i.test(x.title)).filter((x) => { const k = x.who || x.author; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12); };
  page('/about/rights/', layout({
    pathname: '/about/rights/',
    title: 'Copyright and rights: how we check every book | কপিরাইট নীতি | NIMONAS LIBRARY',
    desc: `How NIMONAS LIBRARY checks copyright: every book is public domain in Bangladesh and India (author and translator died in ${LAST_DEATH_YEAR} or earlier). ${num(held.length)} books wait for their year, and the next ones become free on 1 January ${soon[0]}.`,
    body: `<div class="wrap prose">${crumbs([['Home', '/'], ['About', '/about/'], ['Copyright & rights', null]])}
<h1>Copyright &amp; rights <small lang="bn">কপিরাইট নীতি</small></h1>
<p class="lead">Every book in NIMONAS LIBRARY may be shared freely in Bangladesh. We follow the Bangladesh Copyright Act 2023 and Indian law: a work is protected for 60 years after the death of its author, counted from the next 1 January. So in ${LAST_DEATH_YEAR + 61}, a book is free when <b>every author and translator died in ${LAST_DEATH_YEAR} or earlier</b>.</p>
<p class="lead" lang="bn">লেখক ও অনুবাদক দুজনেরই মৃত্যুর ৬০ বছর পর বই কপিরাইটমুক্ত হয়। তাই এখানে শুধু সেই বই, যার লেখক ও অনুবাদক ${num(LAST_DEATH_YEAR, 'bn')} সালের মধ্যে প্রয়াত।</p>
<h2>How we check</h2>
<ol>
<li><b>The text, not only the work.</b> An ancient book can be in a modern, protected translation. We check the translator of every edition, and we never assume that an old work in English is free.</li>
<li><b>Every author and translator counts.</b> Editors, illustrators and writers of introductions are not counted, because we serve the text itself, not their notes or pictures.</li>
<li><b>Trusted sources only.</b> Project Gutenberg, Bangla Wikisource, LibriVox, the Internet Archive (public library scans such as the Digital Library of India) and Project Gutenberg Australia. Never pirated PDFs, Google Drive or Telegram files. See <a href="/about/sources/">Sources &amp; licences</a>.</li>
<li><b>Free in the USA too, where we host it.</b> The books we serve are also public domain in the USA. A few writers who died between 1931 and ${LAST_DEATH_YEAR}, such as George Orwell, are free in Bangladesh but not yet in the USA: we link to them at a partner library and do not host them.</li>
<li><b>When in doubt, leave it out.</b> A book whose rights we cannot confirm is not published. Kafka's Metamorphosis is here only because its translator gave it to Project Gutenberg for free sharing.</li>
</ol>
<h2 id="held">Waiting for their year <small lang="bn">যে বই কপিরাইটমুক্ত হওয়ার অপেক্ষায়</small></h2>
<p><b>${num(held.length)}</b> books on Project Gutenberg and Bangla Wikisource are free in the USA but still protected in Bangladesh, because an author or translator died after ${LAST_DEATH_YEAR}. They are not shown anywhere on this site, and each one appears here on the 1 January it becomes free. Here are the best-known writers of the next years:</p>
${soon.map((y) => `<section id="y${y}" class="rights-year"><h3>Free from 1 January ${y} <span class="muted small">${num(byYear(y).length)} books · writers who died in ${y - 61}</span></h3>
<ul class="plain rights-list">${famous(y).map((x) => `<li><b>${esc(x.title.split(/[:\n]/)[0].slice(0, 80))}</b> <span class="muted">${esc(x.who || x.author)}</span></li>`).join('')}</ul></section>`).join('')}
<h3 id="checking">Bangla books we are still checking <small lang="bn">যেসব বাংলা বইয়ের লেখকের তথ্য যাচাই চলছে</small></h3>
<p>For <b>${num(checking.length)}</b> Bangla Wikisource editions we could not find when the writer died (in Wikidata, which Wikisource uses). Until we can confirm that every writer died in ${LAST_DEATH_YEAR} or earlier, these books are not shown. <span lang="bn">লেখকের মৃত্যুসাল নিশ্চিত না হওয়া পর্যন্ত এই বইগুলো দেখানো হচ্ছে না।</span> If you know a writer's dates, <a href="/about/report/">tell us</a>.</p>
<p class="muted">And ${num(later)} more from ${soon[soon.length - 1] + 1} onwards${held.some((x) => /russell/i.test(x.who)) ? ' (Bertrand Russell, for example, in 2031)' : ''}.</p>
<p><b>Do you hold the rights to a book here, or think we made a mistake?</b> <a href="/about/report/">Tell us</a> and we will check it within a week. <span lang="bn">কপিরাইট নিয়ে কোনো অভিযোগ থাকলে জানান।</span></p>
<p class="muted small">Checked ${BUILT}. Rules in <code>scripts/lib/rights.mjs</code>; the death year of each writer comes from the Project Gutenberg catalogue and, for Bangla Wikisource, from Wikidata.</p>
</div>`,
  }));
}
page('/about/sources/', layout({
  pathname: '/about/sources/', title: 'Sources & licences | NIMONAS LIBRARY', desc: 'Every content source used by NIMONAS LIBRARY, with its licence and how we use it.',
  body: `<div class="wrap prose">${crumbs([['Home', '/'], ['About', '/about/'], ['Sources & licences', null]])}<h1>Sources &amp; licences</h1>
<table class="table"><thead><tr><th>Source</th><th>What we use</th><th>Licence / terms</th><th>How we use it</th></tr></thead><tbody>
${OPEN_SOURCES.map((s) => `<tr><td><a href="${s.url}" rel="noopener">${esc(s.name)}</a></td><td>${esc(s.content)}</td><td>${esc(s.terms)}</td><td>${esc(s.use)}</td></tr>`).join('')}
</tbody></table>
<h2>Link verification</h2><p>${linkStatus.checked_at ? `Last link check: ${esc(linkStatus.checked_at)}, ${Object.keys(linkStatus.results).length} URLs tested.` : 'External links have not yet been checked from our servers. The link monitor (scripts/check-links.mjs) runs on a schedule after deployment; any broken format is removed from book pages automatically.'}</p></div>`,
}));
page('/about/report/', layout({
  pathname: '/about/report/', title: 'Report an issue or suggest a resource | NIMONAS LIBRARY', desc: 'Report copyright concerns, incorrect metadata or harmful content, or suggest a free resource.',
  scripts: ['report.js'],
  body: `<div class="wrap narrow">${crumbs([['Home', '/'], ['About', '/about/'], ['Report', null]])}<h1>Report an issue or suggest a resource</h1>
<form class="form" data-report><label>Type <select name="type"><option value="copyright">Copyright concern</option><option value="metadata">Incorrect metadata</option><option value="broken">Broken link</option><option value="harmful">Harmful content</option><option value="suggest">Suggest a free resource</option></select></label>
<label>Page or resource URL <input name="url" type="url"></label><label>Details <textarea name="details" required maxlength="4000" rows="6"></textarea></label><label>Your email (optional, so we can reply) <input name="email" type="email"></label><button class="btn-gold">Send</button><p data-msg aria-live="polite"></p></form></div>`,
}));
// ---------- advertise with us ----------
page('/advertise/', layout({
  pathname: '/advertise/',
  title: 'Advertise on NIMONAS LIBRARY | বিজ্ঞাপন দিন',
  desc: 'Advertise to readers of English and Bangla books on NIMONAS LIBRARY: banner spaces on the home page, on every book page and on Bangla pages. Direct bookings, no tracking.',
  scripts: ['report.js'],
  body: `<div class="wrap narrow prose">${crumbs([['Home', '/'], ['Advertise', null]])}
<h1>Advertise with us <small lang="bn">বিজ্ঞাপন দিন</small></h1>
<p class="lead">Reach readers of English and Bangla books, students and families in Bangladesh and around the world. NIMONAS LIBRARY has ${books.length.toLocaleString('en')} book pages, ${(55315).toLocaleString('en')} more on demand, the full Quran, and curated pages of famous Bangla and world classics.</p>
<p lang="bn">বাংলা ও ইংরেজি বইয়ের পাঠক, ছাত্রছাত্রী ও পরিবারের কাছে পৌঁছান। নিচের যেকোনো জায়গায় আপনার ব্যানার দিতে পারেন।</p>
<h2>Ad spaces <small lang="bn">বিজ্ঞাপনের জায়গা</small></h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="Advertising spaces and sizes"><table class="wc-table ad-table"><thead><tr><th>Space</th><th>Where it appears</th><th>Size</th><th>Price / month</th><th>Status</th></tr></thead><tbody>
${Object.entries(AD_SLOTS).map(([k, v]) => `<tr id="${k}"><td><b>${esc(k)}</b></td><td>${esc(v.where)}<br><span lang="bn" class="muted small">${esc(v.where_bn)}</span></td><td class="nowrap">${v.size.join('×')}<br><span class="muted small">${v.mobile ? 'phone ' + v.mobile.join('×') : 'wide screens only'}</span></td><td class="ad-price nowrap"><b>৳${v.price.toLocaleString('en')}</b></td><td>${adLive(k) ? 'Booked' : '<b>Available</b>'}</td></tr>`).join('')}
</tbody></table></div>
<h3>Discounts for longer bookings <small lang="bn">দীর্ঘ মেয়াদে ছাড়</small></h3>
<ul class="ad-discounts">${AD_DISCOUNTS.map(([a, b]) => `<li>${esc(a)}: <b>${esc(b)}</b></li>`).join('')}</ul>
<p class="small muted">Prices are per space, per calendar month, in Bangladeshi taka, and include design checks and hosting of your banner. Each space shows one advertiser at a time. Advertisers outside Bangladesh can pay the equivalent in US dollars. Payment by bKash, Nagad or bank transfer, in advance. Prices may change for new bookings; a confirmed booking keeps its price.</p>
<h2>What we accept</h2>
<ul>
<li><b>Banner image and one link.</b> JPG, PNG, WebP or SVG, up to 150 KB, at the exact size above (send a separate mobile image for phones). We host the image ourselves.</li>
<li><b>No tracking.</b> We do not run ad networks, tracking pixels or third-party scripts. Your link can carry your own campaign tag (for example <code>?utm_source=nimonas</code>) so you can count visits in your own analytics.</li>
<li><b>Clearly labelled.</b> Every ad is marked “Advertisement · বিজ্ঞাপন” and its link is marked as sponsored.</li>
<li><b>Quiet where it matters.</b> No ads ever appear on Quran and Islamic pages, inside the book reader, or on account pages.</li>
</ul>
<h2 id="halal">Halal advertising only <small lang="bn">শুধুমাত্র হালাল বিজ্ঞাপন</small></h2>
<p>NIMONAS LIBRARY accepts only advertising that is permissible (halal) in Islam and suitable for every member of the family. We check every banner, its wording and the page it links to before it goes live, and we may refuse or remove any ad without giving a reason, refunding the unused days.</p>
<p lang="bn">NIMONAS LIBRARY শুধু ইসলামে বৈধ (হালাল) এবং পরিবারের সবার জন্য উপযুক্ত বিজ্ঞাপন গ্রহণ করে। প্রতিটি ব্যানার, তার লেখা ও যে পাতায় লিংক যায়, প্রকাশের আগে আমরা যাচাই করি। যেকোনো বিজ্ঞাপন আমরা কারণ না দেখিয়ে বাতিল বা সরিয়ে দিতে পারি; বাকি দিনের টাকা ফেরত দেওয়া হবে।</p>
<h3>Welcome <small lang="bn">যা গ্রহণ করি</small></h3>
<ul class="ad-ok">
<li>Books, publishers, bookshops and stationery <span lang="bn" class="muted">· বই, প্রকাশনী, বইয়ের দোকান ও স্টেশনারি</span></li>
<li>Schools, madrasas, universities, courses, tutoring and educational apps <span lang="bn" class="muted">· স্কুল, মাদ্রাসা, বিশ্ববিদ্যালয়, কোর্স ও শিক্ষামূলক অ্যাপ</span></li>
<li>Halal-certified food, modest clothing, health and household products <span lang="bn" class="muted">· হালাল খাবার, শালীন পোশাক, স্বাস্থ্য ও গৃহস্থালি পণ্য</span></li>
<li>Islamic banks, takaful and Shariah-compliant finance <span lang="bn" class="muted">· ইসলামী ব্যাংক, তাকাফুল ও শরিয়াহসম্মত অর্থসেবা</span></li>
<li>Trade, shipping, logistics, manufacturing, technology and professional services <span lang="bn" class="muted">· বাণিজ্য, শিপিং, লজিস্টিকস, শিল্প, প্রযুক্তি ও পেশাদার সেবা</span></li>
<li>Hajj and Umrah agencies, halal travel, charities and community services <span lang="bn" class="muted">· হজ-উমরাহ এজেন্সি, হালাল ভ্রমণ, দাতব্য ও সমাজসেবা</span></li>
</ul>
<h3>Never accepted <small lang="bn">যা কখনো গ্রহণ করা হয় না</small></h3>
<ul class="ad-no">
<li>Alcohol, pork, and any haram or non-halal food or drink <span lang="bn" class="muted">· মদ, শূকর ও যেকোনো হারাম খাবার-পানীয়</span></li>
<li>Gambling, betting, lotteries, prize draws and casino or fantasy-sports games <span lang="bn" class="muted">· জুয়া, বাজি, লটারি, ক্যাসিনো</span></li>
<li>Interest-based (riba) loans, credit cards, payday loans and conventional insurance <span lang="bn" class="muted">· সুদভিত্তিক ঋণ, ক্রেডিট কার্ড ও প্রচলিত বিমা</span></li>
<li>Forex, crypto, binary options and other speculative trading or get-rich schemes <span lang="bn" class="muted">· ফরেক্স, ক্রিপ্টো ও দ্রুত ধনী হওয়ার স্কিম</span></li>
<li>Tobacco, vaping and drugs <span lang="bn" class="muted">· তামাক, ভেপ ও মাদক</span></li>
<li>Immodest images, adult content, dating and matchmaking with images <span lang="bn" class="muted">· অশালীন ছবি, প্রাপ্তবয়স্ক কনটেন্ট, ডেটিং</span></li>
<li>Music, films, concerts and entertainment promotions <span lang="bn" class="muted">· গান, সিনেমা, কনসার্ট ও বিনোদন প্রচার</span></li>
<li>Astrology, fortune-telling, amulets and magic <span lang="bn" class="muted">· জ্যোতিষ, ভাগ্য গণনা, তাবিজ ও জাদু</span></li>
<li>Religious campaigns of other faiths, sectarian or political campaigns <span lang="bn" class="muted">· অন্য ধর্মের প্রচার, সাম্প্রদায়িক বা রাজনৈতিক প্রচার</span></li>
<li>Anything misleading, unlawful in Bangladesh, or harmful to children <span lang="bn" class="muted">· বিভ্রান্তিকর, বেআইনি বা শিশুদের জন্য ক্ষতিকর যেকোনো কিছু</span></li>
</ul>
<p class="small muted">We sell ads directly and never run ad networks (such as Google AdSense) on NIMONAS LIBRARY, so no ad can appear that we have not checked ourselves. When in doubt, we ask a qualified scholar.</p>
<h2>Book a space <small lang="bn">যোগাযোগ করুন</small></h2>
<p>Tell us which space you want, for how long, and a little about your business. We reply by email within two working days to confirm dates and payment details.</p>
<form class="form" data-report>
<input type="hidden" name="type" value="advertise">
<label>Space you are interested in <select name="url">${Object.keys(AD_SLOTS).map((k) => `<option value="ad-space:${k}">${esc(k)}: ${esc(AD_SLOTS[k].where)}</option>`).join('')}<option value="ad-space:any">Not sure yet</option></select></label>
<label>About your business and campaign <textarea name="details" required maxlength="4000" rows="5" placeholder="Business name, website, what you want to promote, preferred dates"></textarea></label>
<label>Your email <input name="email" type="email" required></label>
<label class="check"><input type="checkbox" name="halal" value="yes" required> I confirm that what I want to advertise follows the <a href="#halal">halal advertising policy</a> above. <span lang="bn">আমি নিশ্চিত করছি যে আমার বিজ্ঞাপন উপরের হালাল নীতিমালা মেনে চলে।</span></label>
<button class="btn-gold">Send enquiry</button><p data-msg aria-live="polite"></p>
</form>
</div>`,
}));
page('/about/privacy/', layout({
  pathname: '/about/privacy/', title: 'Privacy | NIMONAS LIBRARY', desc: 'How NIMONAS LIBRARY handles your data.',
  body: `<div class="wrap narrow prose">${crumbs([['Home', '/'], ['About', '/about/'], ['Privacy', null]])}<h1>Privacy</h1><ul><li>No advertising trackers and no third-party analytics scripts. Ads, where shown, are plain images hosted on this site with a link; they collect nothing about you.</li><li>If you send an advertising enquiry, its text and your email address are also emailed to our admin through the Resend email service so we can reply.</li><li>Without an account, your bookmarks, reading progress and settings stay in your browser's local storage.</li><li>With an account we store your email, a salted password hash, and the bookmarks, lists and progress you create. Your library is private to you.</li><li>Usage statistics (downloads, reads, searches) are counted without personal identifiers.</li><li>Recitation audio streams from EveryAyah.com and book covers load from Project Gutenberg; those sites receive your IP address when you load the files. Low-bandwidth mode turns covers off.</li></ul></div>`,
}));

// ---------- home pages ----------
// Curated, family-friendly picks for the home page (from the Articles & Essays shelves), rotating daily.
const pgByStr = new Map(pgBooks.map((b) => [String(b.source_id), b]));
const ESSENTIAL = (() => {
  const per = ARTICLE_SHELVES.map((sh) => sh.en_items.map((x) => pgByStr.get(String(x.pg))).filter((b) => b && b.cover));
  const out = [], day = Math.floor(Date.now() / 86400000);
  for (let r = 0; out.length < 16 && r < 6; r++) for (const list of per) if (list.length) { const b = list[(day + r) % list.length]; if (!out.includes(b)) out.push(b); }
  return out.slice(0, 16);
})();
// Covers for the hero display: famous books whose Project Gutenberg covers are artwork, plus a Bangla classic.
const HERO_BOOKS = [1342, 2701, 1661, 11, 84].map((n) => pgByStr.get(String(n))).filter((b) => b && b.cover);
const heroBn = (COLLECTIONS.find((c) => c.slug === 'bangla-classics')?.items || [])[0];
// Surah Al-Alaq 96:1, the first revelation: "Read", from the site's verified Quran text.
const IQRA = { ar: hafs['96'][0].text, en: en['96'][0].text.replace(/^\(\d+\)\s*/, '').replace(/\s*[–-]\s*$/, '.'), bn: bn['96'][0].text.replace(/\s*\[[০-৯0-9]+\]/g, '').replace(/\s*[–-]\s*$/, '।') };
const homeShelves = (lang) => [COLLECTIONS[0], COLLECTIONS[1], COLLECTIONS[2]].map((col) => `<h3 class="shelf-title"><a href="/collections/${col.slug}/"${lang === 'bn' && col.title_bn ? ' lang="bn"' : ''}>${esc(lang === 'bn' && col.title_bn ? col.title_bn : col.title)}</a></h3><div class="shelf">${col.items.slice(0, 10).map(bookCard).join('')}</div>`).join('');
const dayIndex = Math.floor(Date.now() / 86400000);
for (const lang of ['en', 'bn', 'ar']) {
  const t = T[lang], p = LANGS[lang].prefix;
  page(`${p}/`, layout({
    lang, pathname: `${p}/`, alternates: { en: '/', bn: '/bn/', ar: '/ar/' },
    title: `${t.brand}: ${t.tagline}`,
    desc: t.heroLead,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'NIMONAS LIBRARY', url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: `${SITE}/search/?q={query}`, 'query-input': 'required name=query' } }],
    scripts: ['home.js'],
    body: `
<section class="hero">
  <div class="wrap">
    <div class="hero-books" aria-hidden="true">${[...HERO_BOOKS.slice(0, 4), heroBn].filter(Boolean).map((b, i) => `<span class="hb hb${i}">${cover(b, 'lg')}</span>`).join('')}</div>
    <p class="hero-mark"><span class="hero-brand">${t.brand}</span><span class="hero-slogan" lang="en">READ</span></p>
    <h1>${t.tagline}</h1>
    <p class="lead">${t.heroLead}</p>
    <form class="big-search" action="/search/" role="search" aria-label="${t.search}: NIMONAS LIBRARY">
      <label class="sr" for="bq">${t.searchPlaceholder}</label>
      <input id="bq" name="q" type="search" placeholder="${esc(t.searchPlaceholder)}" data-ph-short="${lang === 'bn' ? 'বই, লেখক বা বিষয় খুঁজুন' : lang === 'ar' ? 'ابحث عن كتاب أو مؤلف' : 'Search books, authors, topics'}" autocomplete="off" data-suggest>
      <button class="btn-gold">${t.search}</button>
    </form>
    <p class="hero-hints">${['Islamic history', 'Darwin', 'Shakespeare', 'রবীন্দ্রনাথ', 'Al-Fatihah', 'শরৎচন্দ্র', 'children', 'economics'].map((q) => `<a href="/search/?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</p>
    <p class="hero-listen"><a href="/audiobooks/">🎧 <b>${lang === 'bn' ? `অডিওবুক : শুনুন, বিনামূল্যে · ${num(AUDIO.items.length, lang)}টি বই` : lang === 'ar' ? `استمع مجانًا إلى ${num(AUDIO.items.length, lang)} كتابًا صوتيًا` : `Listen free: ${num(AUDIO.items.length)} audiobooks`}</b> <span aria-hidden="true">→</span></a></p>
    <ul class="stats" aria-label="${t.honestCount}">
      <li><b>${num(TOTAL, lang)}</b> <span class="sl-long">${lang === 'en' ? 'free books in English, Bangla & 30 languages' : lang === 'bn' ? 'ইংরেজি, বাংলা ও আরও ৩০ ভাষার ফ্রি বই' : 'كتابًا مجانيًا بالإنجليزية والبنغالية و٣٠ لغة'}</span><span class="sl-short">${lang === 'en' ? 'free books' : lang === 'bn' ? 'ফ্রি বই' : 'كتاب مجاني'}</span></li>
      <li><b>${lang === 'en' ? authors.size.toLocaleString('en-US') : num(authors.size, lang)}</b> <span class="sl-long">${lang === 'en' ? 'authors & translators' : lang === 'bn' ? 'লেখক ও অনুবাদক' : 'مؤلفًا ومترجمًا'}</span><span class="sl-short">${lang === 'en' ? 'writers' : lang === 'bn' ? 'লেখক' : 'مؤلف'}</span></li>
      <li><b>${lang === 'en' ? '6,236' : num(6236, lang)}</b> <span class="sl-long">${lang === 'en' ? 'Quran ayahs, with 2 translations' : lang === 'bn' ? 'কুরআনের আয়াত, ২টি অনুবাদসহ' : 'آية قرآنية مع ترجمتين'}</span><span class="sl-short">${lang === 'en' ? 'Quran ayahs' : lang === 'bn' ? 'কুরআনের আয়াত' : 'آية'}</span></li>
    </ul>
    <nav class="doors" aria-label="${lang === 'bn' ? 'প্রধান বিভাগ' : lang === 'ar' ? 'الأقسام الرئيسية' : 'Main sections'}">
      <a class="door" href="/collections/bangla-classics/"><b lang="bn">বাংলা বই</b><span>${lang === 'bn' ? 'রবীন্দ্রনাথ, শরৎচন্দ্র, বঙ্কিমচন্দ্র ও আরও' : 'Tagore, Sarat Chandra, Bankim Chandra and more'}</span></a>
      <a class="door" href="/collections/most-read-on-project-gutenberg/"><b>${lang === 'bn' ? 'ইংরেজি ক্লাসিক' : lang === 'ar' ? 'كلاسيكيات إنجليزية' : 'English classics'}</b><span>${lang === 'bn' ? 'সবচেয়ে বেশি পড়া বই' : lang === 'ar' ? 'الأكثر قراءة' : 'The most-read free books'}</span></a>
      <a class="door door-quran" href="${p}/quran/"><b>${t.navQuran}</b><span>${lang === 'bn' ? 'আয়াত, অনুবাদ ও তিলাওয়াত' : lang === 'ar' ? 'الآيات والترجمات والتلاوة' : 'Ayahs, translations & recitation'}</span></a>
      <a class="door" href="/free-books-online/"><b>${t.navFree}</b><span>${lang === 'bn' ? 'অন্যান্য বৈধ ফ্রি বইয়ের সাইট' : lang === 'ar' ? 'مواقع قانونية أخرى' : 'Other legal free-book sites'}</span></a>
    </nav>
  </div>
</section>
<section class="continue-strip wrap" data-home-continue hidden aria-label="Continue">
  <h2>${lang === 'bn' ? 'যেখানে থেমেছিলেন' : lang === 'ar' ? 'تابع من حيث توقفت' : 'Continue where you left off'}</h2>
  <div class="cs-list"></div>
</section>
<div class="wrap">
  <section class="ab-band ab-band-top">
    <div class="sec-head"><h2>🎧 ${lang === 'bn' ? 'অডিওবুক : শুনুন, বিনামূল্যে' : lang === 'ar' ? 'كتب صوتية مجانية' : 'Free Audiobooks'} <span lang="bn" class="muted">${lang === 'bn' ? 'Free Audiobooks' : 'অডিওবুক'}</span></h2><a href="/audiobooks/">${t.exploreAll} →</a></div>
    <p class="muted">${lang === 'bn' ? `বিশ্বের প্রিয় ${num(AUDIO.items.length, lang)}টি বই, যত্নে পড়া, আপনার জন্য। যখন খুশি, যেখানে খুশি শুনুন; কোনো সাইন-আপ নেই, কোনো খরচ নেই।` : lang === 'ar' ? `${AUDIO.items.length} من أشهر كتب العالم مسموعة، مجانًا وبلا تسجيل.` : `${AUDIO.items.length} of the world's most-loved books, read aloud. Free, no sign-up: press play.`}</p>
    <div class="shelf">${AUDIO.items.slice(0, 10).map(abCard).join('')}</div>
  </section>
  <section class="rooms" aria-label="${lang === 'bn' ? 'পাঠকক্ষ' : 'Reading rooms'}">
    <div class="sec-head"><h2>${lang === 'bn' ? 'পাঠকক্ষ' : lang === 'ar' ? 'قاعات القراءة' : 'Reading rooms'} <span lang="bn" class="muted">${lang === 'bn' ? 'Reading rooms' : 'পাঠকক্ষ'}</span></h2></div>
    <div class="rooms-grid">
      <a class="room room-masters" href="/masters/"><span class="room-ic" aria-hidden="true">۞</span><b>Rumi · Ghazali · Hafiz · Saadi</b><span lang="bn">সুফি ও মুসলিম মনীষীদের অমর বই</span><small>Masnavi, Alchemy of Happiness, Divan, Gulistan, Iqbal →</small></a>
      <a class="room room-world" href="/world-literature/"><span class="room-ic" aria-hidden="true">✺</span><b>Tolstoy · Dostoevsky · Hugo</b><span lang="bn">বিশ্বসাহিত্যের শ্রেষ্ঠ বই</span><small>War and Peace, Crime and Punishment, Metamorphosis, Animal Farm →</small></a>
      <a class="room room-nobel" href="/nobel-laureates/"><span class="room-ic" aria-hidden="true">✦</span><b>Nobel Prize writers</b><span lang="bn">নোবেলজয়ী লেখকদের বই</span><small>Tagore, Kipling, Hamsun, Yeats, Shaw, Hesse, Hemingway →</small></a>
      <a class="room room-mind" href="/mind-and-self/"><span class="room-ic" aria-hidden="true">❋</span><b>Mind &amp; Self</b><span lang="bn">মন ও আত্মউন্নয়ন</span><small>Calm, willpower, focus, psychology, success →</small></a>
      <a class="room room-ideas" href="/great-ideas/"><span class="room-ic" aria-hidden="true">∑</span><b>Great Ideas</b><span lang="bn">দর্শন, বিজ্ঞান, অর্থনীতি ও ব্যবসা</span><small>Plato, Newton, Darwin, Adam Smith, Henry Ford →</small></a>
      <a class="room room-lang" href="/languages/"><span class="room-ic" aria-hidden="true">文</span><b>Books in 30 languages</b><span lang="bn">অন্য ভাষার বই</span><small>Français, Deutsch, Español, 中文, Ελληνικά, Latina →</small></a>
      <a class="room room-modern" href="/modern-classics/"><span class="room-ic" aria-hidden="true">❧</span><b>Modern Classics</b><span lang="bn">আধুনিক ক্লাসিক</span><small>The Great Gatsby, The Prophet, Siddhartha →</small></a>
    </div>
  </section>
</div>
<div class="wrap home-main">
  ${lang === 'en' || lang === 'bn' ? adSlot('home-top') : ''}
  <section class="daily" data-daily>
    <article class="day-card islamic-card">
      <h2>${t.quranOfDay}</h2>
      <div data-ayah-of-day><p class="muted">…</p></div>
    </article>
    <article class="day-card">
      <h2>${t.bookOfDay}</h2>
      ${(() => { const gw = COLLECTIONS.find((c) => c.slug === 'greatest-works-of-literature'); const b = gw.items[dayIndex % gw.items.length]; return `<a class="book-inline" href="/book/${b.slug}/" data-book-of-day>${cover(b)}<span><b>${esc(b.title.split(':')[0])}</b><br>${esc(b.agents[0]?.name || '')}</span></a>`; })()}
    </article>
  </section>
  <section>
    <div class="sec-head"><h2>${t.categories}</h2><a href="/categories/">${t.exploreAll} →</a></div>
    <div class="cat-grid">${CATEGORIES.map((c) => catCard(c, lang)).join('')}</div>
  </section>
  <section>
    <div class="sec-head"><h2>${t.collections}</h2><a href="/collections/">${t.exploreAll} →</a></div>
    ${homeShelves(lang)}
  </section>
  ${lang === 'en' || lang === 'bn' ? adSlot('home-mid') : ''}
  <section>
    <div class="sec-head"><h2>${t.navJourneys}</h2><a href="/journeys/">${t.exploreAll} →</a></div>
    <div class="col-grid">${JOURNEYS.slice(0, 4).map((j) => `<a class="col-card" href="/journeys/${j.slug}/"><h3>${esc(j.title)}</h3><p>${esc(j.level)}</p><span>${j.steps.length} stages</span></a>`).join('')}</div>
  </section>
  <section class="essential">
    <div class="sec-head"><h2>${lang === 'bn' ? 'অবশ্যপাঠ্য' : lang === 'ar' ? 'قراءات أساسية' : 'Essential reading'} <span lang="bn" class="muted">${lang === 'bn' ? 'Essential reading' : 'অবশ্যপাঠ্য'}</span></h2><a href="/articles/">${t.exploreAll} →</a></div>
    <p class="muted">${lang === 'bn' ? 'দর্শন, সাহিত্য, বিজ্ঞান, ব্যবসা ও ইসলামি চিন্তার শ্রেষ্ঠ বই: প্রতিদিন নতুন বাছাই।' : lang === 'ar' ? 'أفضل الكتب في التجارة والملاحة والفلسفة والعلوم والفكر الإسلامي، باختيار جديد كل يوم.' : 'The great books of philosophy, literature, science, business and Islamic thought: a new selection every day.'}</p>
    <div class="shelf shelf-edition">${ESSENTIAL.map((b) => bookCard({ ...b, cover: null })).join('')}</div>
  </section>
  <section class="ar-band">
    <div class="sec-head"><h2>${lang === 'bn' ? 'প্রবন্ধ ও নিবন্ধ' : lang === 'ar' ? 'مقالات' : 'Articles &amp; Essays'} <span lang="bn" class="muted">${lang === 'bn' ? 'Articles &amp; Essays' : 'প্রবন্ধ ও নিবন্ধ'}</span></h2><a href="/articles/">${t.exploreAll} →</a></div>
    <p class="muted">${lang === 'bn' ? 'ব্যবসা, আন্তর্জাতিক বাণিজ্য, শিপিং, সাহিত্য, ইসলামি চিন্তা, দর্শন ও বিজ্ঞান: বিশ্বসেরা কপিরাইটমুক্ত লেখা, বাংলা ও ইংরেজিতে।' : 'Business, international trade, shipping, literature, Islamic thought, philosophy and science: the world\'s best copyright-free writing, in English and Bangla.'}</p>
    <div class="chips">${ARTICLE_SHELVES.map((s) => `<a class="chip" href="/articles/#${s.key}">${lang === 'bn' ? `<span lang="bn">${esc(s.bn)}</span>` : esc(s.en)}</a>`).join('')}<a class="chip" href="/articles/#trade-school">${lang === 'bn' ? '<span lang="bn">বাণিজ্য ও শিপিং স্কুল</span>' : 'Trade &amp; shipping school'}</a></div>
  </section>
  <section class="free-band">
    <div><h2>${t.navFree}</h2><p>${lang === 'bn' ? 'আমাদের লাইব্রেরিতে নেই? একবার খুঁজলেই ১৪টি বৈধ ফ্রি বইয়ের সাইটে একই বই খুঁজে দেখুন।' : lang === 'ar' ? 'لم تجده هنا؟ ابحث مرة واحدة في ١٤ موقعًا قانونيًا للكتب المجانية.' : 'Not in our library? Search 14 legal free-book websites at once.'}</p></div>
    <div class="chips"><a class="chip" href="/free-books-online/"><b>→</b> ${t.navFree}</a><a class="chip" href="/collections/translated-into-bangla/" lang="bn">বাংলায় অনুবাদ</a><a class="chip" href="/authors/bn/" lang="bn">বাংলা লেখক</a><a class="chip" href="/magazines/" lang="bn">পত্রপত্রিকা</a><a class="chip" href="/masters/">Rumi · Ghazali · Hafiz</a><a class="chip" href="/world-literature/">Tolstoy · Dostoevsky · <span lang="bn">বিশ্বসাহিত্য</span></a><a class="chip" href="/nobel-laureates/">Nobel writers · <span lang="bn">নোবেলজয়ী</span></a><a class="chip" href="/mind-and-self/">Mind &amp; Self · <span lang="bn">আত্মউন্নয়ন</span></a><a class="chip" href="/modern-classics/">Modern Classics · <span lang="bn">আধুনিক ক্লাসিক</span></a><a class="chip" href="/languages/">30 languages · <span lang="bn">অন্য ভাষার বই</span></a><a class="chip" href="/world-classics/">50 World Classics</a><a class="chip" href="/famous-bangla-books/" lang="bn">বিখ্যাত বাংলা বই</a><a class="chip" href="/articles/">Articles &amp; Essays · <span lang="bn">প্রবন্ধ</span></a></div>
  </section>
  <a class="iqra" href="${p}/quran/96/">
    <span class="iqra-ar" lang="ar" dir="rtl">${esc(IQRA.ar)}</span>
    <span class="iqra-tr">${lang === 'bn' ? `<span lang="bn">${esc(IQRA.bn)}</span>` : esc(IQRA.en)}</span>
    <span class="iqra-ref">${lang === 'bn' ? '<span lang="bn">সূরা আল-আলাক ৯৬:১ · প্রথম অবতীর্ণ আয়াত</span>' : lang === 'ar' ? 'سورة العلق ٩٦:١' : 'Surah Al-ʿAlaq 96:1 · the first words revealed'}</span>
  </a>
  <p class="muted small">${t.honestCount}</p>
</div>`,
  }));
}

// ---------- Books in other languages (/languages/) ----------
const WLANGS = {
  fr: ['French', 'Français', 'ফরাসি'], de: ['German', 'Deutsch', 'জার্মান'], fi: ['Finnish', 'Suomi', 'ফিনিশ'], nl: ['Dutch', 'Nederlands', 'ওলন্দাজ'],
  it: ['Italian', 'Italiano', 'ইতালীয়'], es: ['Spanish', 'Español', 'স্প্যানিশ'], pt: ['Portuguese', 'Português', 'পর্তুগিজ'], hu: ['Hungarian', 'Magyar', 'হাঙ্গেরীয়'],
  zh: ['Chinese', '中文', 'চীনা'], sv: ['Swedish', 'Svenska', 'সুইডিশ'], el: ['Greek', 'Ελληνικά', 'গ্রিক'], eo: ['Esperanto', 'Esperanto', 'এস্পেরান্তো'],
  la: ['Latin', 'Latina', 'লাতিন'], ca: ['Catalan', 'Català', 'কাতালান'], da: ['Danish', 'Dansk', 'ড্যানিশ'], tl: ['Tagalog', 'Tagalog', 'তাগালগ'],
  pl: ['Polish', 'Polski', 'পোলিশ'], no: ['Norwegian', 'Norsk', 'নরওয়েজীয়'], ja: ['Japanese', '日本語', 'জাপানি'], fy: ['Frisian', 'Frysk', 'ফ্রিজিয়ান'],
  af: ['Afrikaans', 'Afrikaans', 'আফ্রিকান্স'], cy: ['Welsh', 'Cymraeg', 'ওয়েলশ'], cs: ['Czech', 'Čeština', 'চেক'], ru: ['Russian', 'Русский', 'রুশ'],
  he: ['Hebrew', 'עברית', 'হিব্রু'], te: ['Telugu', 'తెలుగు', 'তেলুগু'], ga: ['Irish', 'Gaeilge', 'আইরিশ'], is: ['Icelandic', 'Íslenska', 'আইসল্যান্ডিক'],
  bg: ['Bulgarian', 'Български', 'বুলগেরীয়'], ro: ['Romanian', 'Română', 'রোমানিয়ান'], sr: ['Serbian', 'Српски', 'সার্বীয়'], sl: ['Slovenian', 'Slovenščina', 'স্লোভেনীয়'],
  ar: ['Arabic', 'العربية', 'আরবি'], fa: ['Persian', 'فارسی', 'ফারসি'], ur: ['Urdu', 'اردو', 'উর্দু'], sa: ['Sanskrit', 'संस्कृतम्', 'সংস্কৃত'], hi: ['Hindi', 'हिन्दी', 'হিন্দি'],
};
{
  const groups = new Map();
  for (const b of otherLang) { const l = b.languages.find((x) => x !== 'en') || b.languages[0]; if (!WLANGS[l]) continue; if (!groups.has(l)) groups.set(l, []); groups.get(l).push(b); }
  // Featured books in other languages (a few dozen) join their language too.
  for (const b of pgBooks) { const l = b.languages.find((x) => x !== 'en' && x !== 'bn'); if (l && WLANGS[l]) { if (!groups.has(l)) groups.set(l, []); groups.get(l).push(b); } }
  const langs = [...groups.entries()].filter(([, v]) => v.length >= 5).sort((a, b) => b[1].length - a[1].length);
  const href = (b) => featuredPg.has(b.source_id) ? `/book/${b.slug}/` : `/ebook/${b.source_id}/`;
  const row = (b) => `<li><a href="${href(b)}">${esc(b.title.split(/\n/)[0].slice(0, 110))}</a> <span class="muted small">${esc(b.agents.filter((a) => a.role === 'author').map((a) => a.name).slice(0, 2).join(', ') || 'Anonymous')}</span></li>`;
  const SHOW = 400;
  const total = langs.reduce((a, [, v]) => a + v.length, 0);
  page('/languages/', layout({
    pathname: '/languages/',
    title: `Free books in ${langs.length} languages: French, German, Spanish, Chinese and more | অন্য ভাষার বই | NIMONAS LIBRARY`,
    desc: `${num(total)} free public-domain books in ${langs.length} languages besides English and Bangla: French, German, Finnish, Dutch, Italian, Spanish, Portuguese, Chinese, Greek, Latin and more. Read online or download.`,
    body: `<section class="hero wc-hero gm-hero"><div class="wrap">
  <p class="eyebrow">NIMONAS LIBRARY · WORLD LANGUAGES</p>
  <p class="hero-bn" lang="bn">অন্য ভাষার বই: ফরাসি, জার্মান, স্প্যানিশ, চীনা, গ্রিক, লাতিন ও আরও</p>
  <h1>Books in ${langs.length} languages</h1>
  <p class="lead">${num(total)} free books in their original languages, for learners, students and native readers. Read online, or download as EPUB or Kindle. Every book is public domain in Bangladesh and the USA.</p>
</div></section>
<div class="wrap wc-main">
  <div class="lang-grid">${langs.map(([l, v]) => `<a class="lang-tile" href="/languages/${l}/" lang="${l}"><b>${esc(WLANGS[l][1])}</b><span lang="en">${esc(WLANGS[l][0])}</span><small lang="bn">${esc(WLANGS[l][2])} · ${num(v.length, 'bn')}টি বই</small></a>`).join('')}</div>
  <aside class="notice"><b>Arabic, Persian, Urdu and Sanskrit?</b> Few classic books in these languages are in open e-text libraries yet. The Quran is in our <a href="/quran/">Quran section</a> with Arabic text and translations, and the great Persian and Arabic masters are in English at <a href="/masters/">Rumi, Ghazali, Hafiz</a>. Bangla books are on the <a href="/bn/">Bangla home page</a>.</aside>
</div>`,
  }));
  for (const [l, v] of langs) {
    v.sort((a, b) => (b.pop || 0) - (a.pop || 0));
    const [en, own, bn] = WLANGS[l];
    page(`/languages/${l}/`, layout({
      pathname: `/languages/${l}/`,
      title: `Free ${en} books (${own}): ${num(v.length)} public-domain e-books | NIMONAS LIBRARY`,
      desc: `${num(v.length)} free ${en} books to read online or download: ${v.slice(0, 5).map((b) => b.title.split(/\n/)[0].slice(0, 40)).join(', ')} and more.`,
      body: `<div class="wrap">${crumbs([['Home', '/'], ['Languages', '/languages/'], [en, null]])}
<h1>${esc(en)} books <small lang="${l}">${esc(own)}</small> <small lang="bn">${esc(bn)} বই</small></h1>
<p class="lead">${num(v.length)} free books in ${esc(en)}, most-read first.${v.length > SHOW ? ` The top ${SHOW} are listed here; <a href="/search/?q=${encodeURIComponent(en)}">search</a> finds the rest.` : ''}</p>
${adSlot('listing')}
<ol class="lang-list" lang="${l}">${v.slice(0, SHOW).map(row).join('')}</ol>
<p class="muted small"><a href="/languages/">All languages</a> · Catalogue from Project Gutenberg, ${BUILT}.</p>
</div>`,
    }));
  }
}

// ---------- full catalogue (on-demand pages) ----------
const SHARDS = 400;
const shards = Array.from({ length: SHARDS }, () => ({}));
for (const b of longTail) {
  shards[b.source_id % SHARDS][b.source_id] = { t: b.title, a: b.agents.map((x) => [x.name, x.role, x.dates]), l: b.languages, s: b.subjects, c: b.categories, lc: b.locc, i: b.issued, p: b.pop, ty: b.type, f: b.formats.length ? 1 : 0 };
  sitemap.push({ loc: `${SITE}/ebook/${b.source_id}/`, alternates: { en: `/ebook/${b.source_id}/` } });
}
for (const b of pgBooks) shards[b.source_id % SHARDS][b.source_id] = { go: `/book/${b.slug}/` };
shards.forEach((sh, n) => write(`data/eb/${n}.json`, JSON.stringify(sh)));
const clean = (x) => String(x).replace(/[\t\n\r]+/g, ' ');
write('data/eb/titles.tsv', longTail.map((b) => [b.source_id, clean(b.title), clean(b.agents.map((a) => a.name).join(', ')), b.pop].join('\t')).join('\n'));
write('data/eb/meta.json', JSON.stringify({ shards: SHARDS, popularity_fetched: popularity.fetched, built: BUILT, categories: Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name])), others: FREE_SITES.filter((x) => OTHER_PG.includes(x.name) && x.search).map((x) => ({ name: x.name, tpl: x.search('{q}') })) }));
// Page shell for on-demand pages: same layout, with placeholders the function fills (values are escaped there).
const shell = layout({ pathname: '/ebook/__ID__/', title: '__TITLE__', desc: '__DESC__', body: '__BODY__' });
sitemap.pop();
write('data/eb/template.html', shell);

// ---------- 404, robots, sitemap, headers, manifest ----------
// Old and alternate addresses forward to the canonical domain (same path), until a
// Cloudflare redirect rule does it at the edge.
write('host-redirect.js', `(function(){var c=${JSON.stringify(new URL(SITE).host)},h=location.hostname,o=['library.nimonas.com.bd','www.nimonaslibrary.com'];if(h!==c&&o.indexOf(h)>-1){location.replace('https://'+c+location.pathname+location.search+location.hash);}})();\n`);
write('404.html', layout({ pathname: '/404', noindex: true, title: 'Page not found | NIMONAS LIBRARY', desc: 'Not found', body: `<div class="wrap narrow"><h1>Page not found</h1><p class="notice" data-bn-note hidden lang="bn">এই বাংলা বইটি এখন দেখানো হচ্ছে না: লেখক বা অনুবাদকের মৃত্যুসাল নিশ্চিত হওয়া পর্যন্ত, কিংবা কপিরাইটের মেয়াদ শেষ না হওয়া পর্যন্ত। <a href="/about/rights/#checking">কেন? ›</a><br><span lang="en">This Bangla book is not shown for now: it waits until its writer's dates are confirmed or its copyright ends. <a href="/about/rights/#checking">Why? ›</a></span></p><p>Try searching the library instead.</p><form class="big-search" action="/search/"><input name="q" type="search" aria-label="Search"><button class="btn-gold">Search</button></form></div>` }));
write('robots.txt', `User-agent: *\nDisallow: /api/\nDisallow: /admin/\nDisallow: /search/\nDisallow: /account/\nDisallow: /library/\nDisallow: /read/\nSitemap: ${SITE}/sitemap.xml\n`);
const urls = sitemap.filter((u) => !u.loc.endsWith('/404'));
const chunk = 40000;
const smFiles = [];
for (let i = 0; i < urls.length; i += chunk) {
  const name = `sitemap-${i / chunk + 1}.xml`;
  smFiles.push(name);
  write(name, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.slice(i, i + chunk).map((u) => `<url><loc>${u.loc}</loc><lastmod>${BUILT}</lastmod>${Object.keys(u.alternates).length > 1 ? Object.entries(u.alternates).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${h}"/>`).join('') : ''}</url>`).join('\n')}\n</urlset>`);
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${smFiles.map((f) => `<sitemap><loc>${SITE}/${f}</loc><lastmod>${BUILT}</lastmod></sitemap>`).join('')}</sitemapindex>`);
// Old author-page URLs (from before the date-parsing fix) redirect permanently to the new ones.
const authorRedirects = [...authors.values()].filter((a) => a.oldSlug && a.works.length >= 2).map((a) => `/author/${a.oldSlug}/ /author/${a.slug}/ 301`);
if (authorRedirects.length > 1900) throw new Error('Too many redirects for Cloudflare Pages: ' + authorRedirects.length);
const heldRedirects = HELD.filter((x) => x.origin === 'pg' && x.slug && pgFeaturedSlugs.has(x.slug)).map((x) => `/book/${x.slug}/ /about/rights/#y${x.freeFrom} 302`);
write('_redirects', [...authorRedirects, ...heldRedirects].join('\n') + '\n');
write('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; img-src 'self' data: https://www.gutenberg.org https://archive.org https://*.archive.org; media-src https://everyayah.com https://*.everyayah.com https://archive.org https://*.archive.org; style-src 'self'; style-src-attr 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  Cache-Control: public, max-age=0, must-revalidate, no-transform
  Speculation-Rules: "/speculation-rules.json"
/speculation-rules.json
  Content-Type: application/speculationrules+json
/assets/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/data/*
  ! Cache-Control
  Cache-Control: public, max-age=3600
/admin/*
  ! Cache-Control
  Cache-Control: no-store, no-transform
`);
// "no-transform" on pages stops Cloudflare from inserting its analytics beacon (our privacy page promises
// no third-party analytics, and the CSP would block it anyway, leaving a console error for every visitor).
// Instant page loads: browsers that support it prefetch a link when the visitor hovers or presses on it.
write('speculation-rules.json', JSON.stringify({ prefetch: [{ source: 'document', where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/api/*', '/account/*', '/admin/*', '/read/*', '/*\\?*'] } }, { not: { selector_matches: '[rel~=nofollow], [download]' } }] }, eagerness: 'moderate' }] }));
write('manifest.webmanifest', JSON.stringify({ name: 'NIMONAS LIBRARY', short_name: 'NIMONAS', start_url: '/', display: 'standalone', background_color: '#f6f1e6', theme_color: '#173d31', icons: [{ src: `/assets/img/favicon.svg?v=${IMGV}`, sizes: 'any', type: 'image/svg+xml' }, { src: `/assets/img/icon-192.png?v=${IMGV}`, sizes: '192x192', type: 'image/png' }, { src: `/assets/img/icon-512.png?v=${IMGV}`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }));

// ---------- assets ----------
cpSync(path.join(root, 'src', 'css'), path.join(out, 'assets', BUILD_ID, 'css'), { recursive: true });
cpSync(path.join(root, 'src', 'js'), path.join(out, 'assets', BUILD_ID, 'js'), { recursive: true });
cpSync(path.join(root, 'src', 'img'), path.join(out, 'assets', 'img'), { recursive: true });
const fonts = [
  ['@fontsource/inter/files', ['inter-latin-400-normal.woff2', 'inter-latin-600-normal.woff2']],
  ['@fontsource/literata/files', ['literata-latin-400-normal.woff2', 'literata-latin-600-normal.woff2', 'literata-latin-400-italic.woff2']],
  ['@fontsource/noto-naskh-arabic/files', ['noto-naskh-arabic-arabic-400-normal.woff2', 'noto-naskh-arabic-arabic-700-normal.woff2']],
  ['@fontsource/noto-sans-bengali/files', ['noto-sans-bengali-bengali-400-normal.woff2', 'noto-sans-bengali-bengali-600-normal.woff2']],
];
mkdirSync(path.join(out, 'assets', 'fonts'), { recursive: true });
for (const [dir, files] of fonts) for (const f of files) cpSync(path.join(root, 'node_modules', dir, f), path.join(out, 'assets', 'fonts', f));

// ---------- build report ----------
const report = {
  built: BUILT,
  catalogue_records: books.length,
  project_gutenberg_records: pgBooks.length,
  bangla_wikisource_records: bnBooks.length,
  bangla_with_full_text: bnBooks.filter((b) => b.work).length,
  distinct_titles: new Set(books.map((b) => b.title.toLowerCase())).size,
  records_with_download_formats: books.filter((b) => b.formats.some((f) => f.download)).length,
  download_links_total: books.reduce((n, b) => n + b.formats.filter((f) => f.download).length, 0),
  download_links_verified: Object.values(linkStatus.results).filter((r) => r.ok).length,
  authors: authors.size,
  quran: { surahs: 114, ayahs: 6236, translations: 2, reciters: RECITERS.length },
  hadith_collections_linked: HADITH_COLLECTIONS.length,
  tafsir_works_linked: TAFSIR_WORKS.length,
  pages: urls.length,
  full_catalogue_on_demand: longTail.length,
  bangla_periodicals: PERIODICALS.length,
  bangla_periodical_issues: PERIODICAL_ISSUES,
  total_books: TOTAL,
};
write('data/build-report.json', JSON.stringify(report, null, 1));
console.log('Build complete:', JSON.stringify(report));
