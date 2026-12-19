/* NIMONAS LIBRARY app.
   A single-page web app that lives at nimonaslibrary.com/app/ and reads the site's own
   catalogue (/data/catalog.json). Saved books, reading progress and history use the
   website's storage (localStorage "nwl:items"), so the app and the site's My Library
   always show the same books, and the site syncs them to a signed-in account.
   No data leaves the browser except the anonymous read/download counts the site already makes. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- strings
  const S = {
    en: {
      home: 'Home', search: 'Search', categories: 'Categories', library: 'My Library', more: 'More', langBtn: 'বাং',
      heroBn: 'READ', heroEn: 'A Universe of Knowledge. Open to Everyone.',
      ph: 'Search books, authors, subjects…', stats: (n, b) => `${fmt(n)} free books · ${fmt(b)} in Bangla · read, download or save`,
      cont: 'Continue reading', saved: 'Saved books', popular: 'Most read classics', bangla: 'বাংলা বই · Bangla books', picks: "Today's picks",
      cats: 'Discover by subject', islamic: 'Quran & Islamic knowledge', explore: 'Explore the full library', seeAll: 'See all',
      surprise: '🎲 Surprise me', results: (n) => `${fmt(n)} result${n === 1 ? '' : 's'}`, noRes: (q) => `No books in the library match “${q}”.`,
      noResTip: 'Try fewer words or another spelling. Bangla and English both work.', siteSearch: 'Search the whole website (Quran, hadith, guides…)',
      all: 'All', english: 'English', banglaL: 'বাংলা', sort: 'Sort', sPop: 'Most read', sAz: 'A–Z', sNew: 'Newest release', more2: 'Show more',
      by: 'by', readReader: 'Read in NIMONAS Reader', readReaderS: 'font size, night mode, bookmarks', readOnline: 'Read online', readOnlineS: 'HTML · Project Gutenberg',
      epub: 'EPUB', kindle: 'Kindle', txt: 'Plain text', pdf: 'PDF', readDl: 'Read & download', readDlS: 'Wikisource · EPUB · PDF',
      save: '☆ Save', savedBtn: '★ Saved', share: 'Share', fullPage: 'Open full book page', copied: 'Link copied',
      lang: 'Language', subjects: 'Subjects', cat: 'Categories', year: 'Released', formats: 'Formats', rights: 'Rights', source: 'Source',
      pd: 'Public domain (USA)', free: 'Free to read', cc: 'Creative Commons',
      moreBy: 'More by', similar: 'Similar books', notFound: 'This book is not in the catalogue.',
      libNote: 'Saved on this device and shared with the website\'s My Library. Sign in on the website to sync across devices.',
      progress: 'In progress', history: 'Reading history', noSaved: 'Tap ☆ Save on any book and it appears here.', noProg: 'Books you open in the NIMONAS Reader appear here with your progress.',
      clearH: 'Clear history', remove: 'Remove', signIn: 'Sign in / account',
      settings: 'Settings', dark: 'Night mode', darkS: 'Dark colours, easier at night', contrast: 'High contrast', lowbw: 'Data saver', lowbwS: 'Hide cover pictures to save mobile data',
      appLang: 'App language', install: 'Install the app', installS: 'Free. No Play Store needed. Works offline.', installBtn: 'Install',
      ios: 'On iPhone / iPad: tap Share ⬆︎, then “Add to Home Screen”.', installed: 'You are using the installed app.', otherBrowser: 'Use your browser menu → “Install app” or “Add to Home screen”.',
      offlineData: 'Offline catalogue', offlineDataS: (s) => `Search and browse work without internet. ${s}`, refresh: 'Update now', updated: 'Catalogue updated',
      website: 'Open the full website', about: 'About NIMONAS LIBRARY', report: 'Report a problem', advertise: 'Advertise',
      offline: 'You are offline. Search and browsing still work; reading needs internet.', loadFail: 'Could not load the catalogue. Check your connection and try again.', retry: 'Try again',
      toastSaved: 'Saved to My Library', toastRemoved: 'Removed from My Library', update: 'A new version is ready.', reload: 'Reload',
      allCats: 'All categories', books: 'books', surah: 'Surah', ayahs: 'ayahs', inCat: 'in this category',
      aiTitle: 'Ask AI about this book', aiSub: 'Free · clear answers in English or বাংলা', aiPh: 'Ask anything about this book…',
      aiChips: ['What is this book about?', 'Should I read it? Who is it for?', 'Main themes and characters', 'Explain it simply, like to a student', 'Books like this'],
      askAny: 'Ask about any book', askAnySub: 'Your free AI librarian. Ask about any book, author or what to read next, in English or বাংলা.', askAnyPh: 'Name a book or ask what to read…',
      askAnyEx: ['Tell me about Pather Panchali', 'Is 1984 by Orwell good for a 15-year-old?', 'Crime and Punishment: what is it about, without spoilers?', 'Best books to start reading Russian literature', 'Recommend books by Imam Ghazali', 'What should I read after Sherlock Holmes?'],
      aiThinking: 'Looking into it…', aiFind: 'Read free in NIMONAS LIBRARY', aiCopy: 'Copy', aiCopied: 'Copied ✓', aiNew: 'New question', aiSrc: 'Facts from',
      aiNote: 'AI can make mistakes. Answers use the library catalogue and Wikipedia. Nothing you ask is stored.', aiBanner: 'Ask AI about any book', aiBannerS: 'What is it about? Should I read it? What next? Free answers in seconds.',
      aiNoRes: (q) => `✨ Ask AI about “${q}”`, aiListen: '🔊 Listen', aiStop: '■ Stop',
    },
    bn: {
      home: 'হোম', search: 'খুঁজুন', categories: 'বিষয়', library: 'আমার লাইব্রেরি', more: 'আরও', langBtn: 'EN',
      heroBn: 'READ', heroEn: 'জ্ঞানের এক মহাবিশ্ব, সবার জন্য উন্মুক্ত।',
      ph: 'বই, লেখক বা বিষয় খুঁজুন…', stats: (n, b) => `${fmt(n)}টি বিনামূল্যের বই · ${fmt(b)}টি বাংলায় · পড়ুন, ডাউনলোড বা সংরক্ষণ করুন`,
      cont: 'যেখানে ছিলেন', saved: 'সংরক্ষিত বই', popular: 'সবচেয়ে বেশি পড়া ক্লাসিক', bangla: 'বাংলা বই', picks: 'আজকের বাছাই',
      cats: 'বিষয় অনুযায়ী খুঁজুন', islamic: 'কুরআন ও ইসলামি জ্ঞান', explore: 'পুরো লাইব্রেরি ঘুরে দেখুন', seeAll: 'সব দেখুন',
      surprise: '🎲 যেকোনো একটি বই', results: (n) => `${fmt(n)}টি ফলাফল`, noRes: (q) => `“${q}” এর সাথে মেলে এমন কোনো বই নেই।`,
      noResTip: 'কম শব্দ বা অন্য বানানে চেষ্টা করুন। বাংলা ও ইংরেজি দুটোই চলে।', siteSearch: 'পুরো ওয়েবসাইটে খুঁজুন (কুরআন, হাদিস, গাইড…)',
      all: 'সব', english: 'English', banglaL: 'বাংলা', sort: 'সাজান', sPop: 'বেশি পড়া', sAz: 'অ–য', sNew: 'নতুন প্রকাশ', more2: 'আরও দেখুন',
      by: '', readReader: 'নিমোনাস রিডারে পড়ুন', readReaderS: 'ফন্ট সাইজ, নাইট মোড, বুকমার্ক', readOnline: 'অনলাইনে পড়ুন', readOnlineS: 'HTML · Project Gutenberg',
      epub: 'EPUB', kindle: 'Kindle', txt: 'টেক্সট', pdf: 'PDF', readDl: 'পড়ুন ও ডাউনলোড করুন', readDlS: 'উইকিসংকলন · EPUB · PDF',
      save: '☆ সংরক্ষণ', savedBtn: '★ সংরক্ষিত', share: 'শেয়ার', fullPage: 'বইয়ের পূর্ণ পাতা খুলুন', copied: 'লিংক কপি হয়েছে',
      lang: 'ভাষা', subjects: 'বিষয়বস্তু', cat: 'বিভাগ', year: 'প্রকাশ', formats: 'ফরম্যাট', rights: 'স্বত্ব', source: 'উৎস',
      pd: 'পাবলিক ডোমেইন (যুক্তরাষ্ট্র)', free: 'বিনামূল্যে পড়া যায়', cc: 'ক্রিয়েটিভ কমন্স',
      moreBy: 'একই লেখকের আরও বই:', similar: 'এরকম আরও বই', notFound: 'এই বইটি তালিকায় নেই।',
      libNote: 'এই ডিভাইসে সংরক্ষিত, ওয়েবসাইটের "My Library"-র সাথে একই। সব ডিভাইসে পেতে ওয়েবসাইটে সাইন ইন করুন।',
      progress: 'পড়া চলছে', history: 'পড়ার ইতিহাস', noSaved: 'যেকোনো বইয়ে ☆ সংরক্ষণ চাপুন, এখানে চলে আসবে।', noProg: 'নিমোনাস রিডারে খোলা বই এখানে অগ্রগতিসহ দেখা যাবে।',
      clearH: 'ইতিহাস মুছুন', remove: 'মুছুন', signIn: 'সাইন ইন / অ্যাকাউন্ট',
      settings: 'সেটিংস', dark: 'নাইট মোড', darkS: 'গাঢ় রং, রাতে চোখের আরাম', contrast: 'হাই কনট্রাস্ট', lowbw: 'ডেটা সেভার', lowbwS: 'মোবাইল ডেটা বাঁচাতে প্রচ্ছদের ছবি লুকান',
      appLang: 'অ্যাপের ভাষা', install: 'অ্যাপটি ইনস্টল করুন', installS: 'বিনামূল্যে। প্লে স্টোর লাগবে না। অফলাইনেও চলে।', installBtn: 'ইনস্টল',
      ios: 'আইফোন / আইপ্যাডে: Share ⬆︎ চেপে “Add to Home Screen” বেছে নিন।', installed: 'আপনি ইনস্টল করা অ্যাপ ব্যবহার করছেন।', otherBrowser: 'ব্রাউজারের মেনু → “Install app” বা “Add to Home screen” চাপুন।',
      offlineData: 'অফলাইন তালিকা', offlineDataS: (s) => `ইন্টারনেট ছাড়াও খোঁজা ও ঘোরা যায়। ${s}`, refresh: 'এখনই হালনাগাদ', updated: 'তালিকা হালনাগাদ হয়েছে',
      website: 'পুরো ওয়েবসাইট খুলুন', about: 'নিমোনাস লাইব্রেরি সম্পর্কে', report: 'সমস্যা জানান', advertise: 'বিজ্ঞাপন',
      offline: 'আপনি অফলাইনে আছেন। খোঁজা ও ঘোরা চলবে; পড়তে ইন্টারনেট লাগবে।', loadFail: 'তালিকা লোড হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', retry: 'আবার চেষ্টা',
      toastSaved: 'আমার লাইব্রেরিতে রাখা হয়েছে', toastRemoved: 'আমার লাইব্রেরি থেকে সরানো হয়েছে', update: 'নতুন সংস্করণ প্রস্তুত।', reload: 'রিলোড',
      allCats: 'সব বিষয়', books: 'টি বই', surah: 'সূরা', ayahs: 'আয়াত', inCat: 'এই বিষয়ে',
      aiTitle: 'এই বই সম্পর্কে এআই-কে জিজ্ঞেস করুন', aiSub: 'বিনামূল্যে · বাংলা বা ইংরেজিতে পরিষ্কার উত্তর', aiPh: 'এই বই নিয়ে যেকোনো প্রশ্ন লিখুন…',
      aiChips: ['বইটি কী নিয়ে?', 'আমার কি পড়া উচিত? কাদের জন্য?', 'মূল বিষয় ও চরিত্র', 'সহজ করে বুঝিয়ে বলো', 'এরকম আরও বই'],
      askAny: 'যেকোনো বই সম্পর্কে জিজ্ঞেস করুন', askAnySub: 'আপনার বিনামূল্যের এআই লাইব্রেরিয়ান। যেকোনো বই, লেখক বা এরপর কী পড়বেন, বাংলা বা ইংরেজিতে জিজ্ঞেস করুন।', askAnyPh: 'বইয়ের নাম লিখুন বা কী পড়বেন জিজ্ঞেস করুন…',
      askAnyEx: ['পথের পাঁচালী বইটি সম্পর্কে বলো', 'রবীন্দ্রনাথের গীতাঞ্জলি কেন বিখ্যাত?', 'অপরাধ ও শাস্তি (Crime and Punishment) কী নিয়ে?', 'ইমাম গাজ্জালির কোন বই আগে পড়ব?', 'ছোটদের জন্য ভালো ক্লাসিক বই কোনগুলো?', 'শার্লক হোমস শেষ করে কী পড়ব?'],
      aiThinking: 'খুঁজে দেখছি…', aiFind: 'নিমোনাস লাইব্রেরিতে বিনামূল্যে পড়ুন', aiCopy: 'কপি', aiCopied: 'কপি হয়েছে ✓', aiNew: 'নতুন প্রশ্ন', aiSrc: 'তথ্যসূত্র',
      aiNote: 'এআই ভুল করতে পারে। উত্তর লাইব্রেরির তালিকা ও উইকিপিডিয়া থেকে নেওয়া। আপনার প্রশ্ন সংরক্ষণ করা হয় না।', aiBanner: 'যেকোনো বই সম্পর্কে এআই-কে জিজ্ঞেস করুন', aiBannerS: 'বইটি কী নিয়ে? পড়া উচিত কি? এরপর কী পড়বেন? কয়েক সেকেন্ডে বিনামূল্যে উত্তর।',
      aiNoRes: (q) => `✨ “${q}” সম্পর্কে এআই-কে জিজ্ঞেস করুন`, aiListen: '🔊 শুনুন', aiStop: '■ থামান',
    },
  };
  const LANGNAME = { en: 'English', bn: 'বাংলা', de: 'Deutsch', el: 'Ελληνικά', es: 'Español', fi: 'Suomi', fr: 'Français', it: 'Italiano', la: 'Latina', nl: 'Nederlands', und: '—' };
  const FMT = { en: new Intl.NumberFormat('en'), bn: new Intl.NumberFormat('bn-BD') };

  // ---------------------------------------------------------------- store (same format as the website's store.js)
  const KEY = 'nwl:items';
  const readAll = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const writeAll = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
  const store = {
    set(kind, key, value) { const all = readAll(); all[kind + '|' + key] = { kind, key: String(key), value, at: Date.now(), deleted: false }; writeAll(all); },
    remove(kind, key) { const all = readAll(), k = kind + '|' + key; if (!all[k]) return; all[k] = Object.assign({}, all[k], { deleted: true, at: Date.now() }); writeAll(all); },
    get(kind, key) { const it = readAll()[kind + '|' + key]; return it && !it.deleted ? it.value : undefined; },
    list(kind) { return Object.values(readAll()).filter((i) => i.kind === kind && !i.deleted).sort((a, b) => b.at - a.at); },
  };
  const setting = (k, v) => { try { return v === undefined ? localStorage.getItem('nwl:s:' + k) : localStorage.setItem('nwl:s:' + k, v); } catch (e) { return null; } };

  let lang = document.documentElement.dataset.lang === 'bn' ? 'bn' : 'en';
  const t = (k) => S[lang][k];
  const fmt = (n) => FMT[lang].format(n);

  // ---------------------------------------------------------------- helpers
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const isBn = (s) => /[\u0980-\u09FF]/.test(s || '');
  const L = (s) => (isBn(s) ? ' lang="bn"' : '');
  const view = $('#view');
  const hashOf = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const track = (event, resource) => { try { navigator.sendBeacon && navigator.sendBeacon('/api/events', JSON.stringify({ event, resource })); } catch (e) {} };
  let toastTimer;
  function toast(msg, action) {
    const el = $('#toast');
    el.innerHTML = esc(msg) + (action ? ` <button class="link-btn" style="color:var(--gold-2);margin-left:8px">${esc(action.label)}</button>` : '');
    if (action) el.querySelector('button').onclick = action.run;
    el.hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, action ? 10000 : 2600);
  }

  // ---------------------------------------------------------------- data
  let DB = null; // { books, byId, cats, catBy, surahs, pgCount, bnCount }
  let dbPromise = null;
  function loadDB() {
    if (dbPromise) return dbPromise;
    const j = (u, fallback) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }).catch((e) => { if (fallback !== undefined) return fallback; throw e; });
    dbPromise = Promise.all([j('/data/catalog.json'), j('/data/categories.json', []), j('/data/surahs.json', [])]).then(([cat, cats, surahs]) => {
      const books = cat.filter((b) => b && b.i && b.s && b.t);
      const byId = new Map();
      for (const b of books) {
        b.au = (b.a || []).filter((x) => x[1] === 0).map((x) => x[0]);
        if (!b.au.length) b.au = (b.a || []).map((x) => x[0]);
        b.auS = b.au.join(', ');
        b.bn = b.o === 'bnws' || (b.l || []).includes('bn');
        b.n = b.o === 'pg' ? b.i.slice(3) : null;
        b.p = b.p || 0;
        byId.set(b.i, b);
      }
      const catBy = new Map(cats.map((c) => [c.slug, c]));
      DB = { books, byId, cats, catBy, surahs, pgCount: books.filter((b) => !b.bn).length, bnCount: books.filter((b) => b.bn).length };
      Search.build(books);
      setTimeout(() => { if (!document.documentElement.classList.contains('lowbw')) loadExtra(); }, 1500);
      return DB;
    });
    dbPromise.catch(() => { dbPromise = null; });
    return dbPromise;
  }

  // ---------------------------------------------------------------- full Project Gutenberg catalogue (55,000+ more English books)
  // The website lists these in /data/eb/titles.tsv (id, title, authors, popularity) and keeps details in
  // /data/eb/<id % 400>.json. Their pages on the site are /ebook/<id>/.
  let extraPromise = null;
  function loadExtra() {
    if (extraPromise) return extraPromise;
    extraPromise = loadDB().then(() => fetch('/data/eb/titles.tsv')).then((r) => (r.ok ? r.text() : '')).then((txt) => {
      const add = [];
      for (const line of txt.split('\n')) {
        const [n, t, a, p] = line.split('\t');
        if (!n || !t || DB.byId.has('pg-' + n)) continue;
        const au = a ? a.split(', ') : [];
        const b = { i: 'pg-' + n, n, x: true, t, a: au.map((x) => [x, 0]), au, auS: au.join(', '), p: Number(p) || 0, ty: 'book', o: 'pg', l: ['en'], c: [], k: [], f: ['EPUB', 'Kindle (KF8)', 'Plain text (UTF-8)'], cv: 1, bn: false, h: (Number(n) * 37) % 360 };
        DB.byId.set(b.i, b); add.push(b);
      }
      DB.books.push(...add);
      DB.pgCount += add.length;
      Search.add(add);
      $$('.stats').forEach((el) => { el.textContent = t('stats')(DB.books.length, DB.bnCount); });
      dispatchEvent(new Event('nimonas:extra'));
      return add.length;
    }).catch(() => { extraPromise = null; return 0; });
    return extraPromise;
  }
  // Details (subjects, categories, release date, contributors) for one of those books.
  const shardCache = new Map();
  function loadDetails(b) {
    if (!b.x || b.det) return Promise.resolve(b);
    const sh = Number(b.n) % 400;
    if (!shardCache.has(sh)) shardCache.set(sh, fetch(`/data/eb/${sh}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => { shardCache.delete(sh); return {}; }));
    return shardCache.get(sh).then((all) => {
      const d = all[b.n];
      if (d && d.t) {
        b.t = d.t; b.a = (d.a || []).map((x) => [x[0], x[1] === 'author' ? 0 : 1]);
        b.au = b.a.filter((x) => x[1] === 0).map((x) => x[0]); if (!b.au.length) b.au = b.a.map((x) => x[0]);
        b.auS = b.au.join(', '); b.k = d.s || []; b.c = d.c || []; b.y = d.i || ''; b.l = d.l || b.l; b.ty = d.ty || 'book';
        if (b.ty !== 'book') { b.f = []; b.cv = 0; }
        b.det = true;
      }
      return b;
    });
  }
  // A book page link like #/book/pg-12345 for a book not yet in memory.
  function findBook(id) {
    if (DB.byId.get(id)) return Promise.resolve(DB.byId.get(id));
    if (!/^pg-\d+$/.test(id)) return Promise.resolve(null);
    return loadExtra().then(() => DB.byId.get(id) || null);
  }

  // ---------------------------------------------------------------- search engine
  // Multilingual (English, Bangla), accent-insensitive, prefix + 1-typo tolerant, synonym aware.
  const Search = (function () {
    const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    const STOP = new Set('the a an of and to in on for by with book books'.split(' '));
    const SYN = [
      ['tagore', 'rabindranath', 'রবীন্দ্রনাথ', 'ঠাকুর'], ['nazrul', 'নজরুল'], ['bankim', 'বঙ্কিমচন্দ্র'], ['sarat', 'শরৎচন্দ্র'],
      ['poetry', 'poems', 'verse', 'কবিতা'], ['novel', 'fiction', 'উপন্যাস'], ['story', 'stories', 'গল্প'], ['history', 'ইতিহাস'],
      ['science', 'বিজ্ঞান'], ['children', 'juvenile', 'শিশু', 'ছোটদের'], ['philosophy', 'দর্শন'], ['economics', 'অর্থনীতি'],
      ['islam', 'islamic', 'muslim', 'ইসলাম'], ['quran', 'koran', 'কুরআন', 'কোরআন'], ['mathematics', 'math', 'maths', 'গণিত'], ['drama', 'plays', 'নাটক'],
      ['sherlock', 'holmes'], ['psychology', 'মনোবিজ্ঞান'], ['religion', 'ধর্ম'],
    ].map((g) => g.map(norm));
    const expand = (tok) => { const out = new Set([tok]); for (const g of SYN) if (g.includes(tok)) g.forEach((v) => out.add(v)); return [...out]; };
    function lev1(a, b) {
      if (a === b) return true;
      const la = a.length, lb = b.length;
      if (Math.abs(la - lb) > 1) return false;
      let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
      if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
      return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
    }
    let docs = [];
    const doc = (b) => ({
        b,
        f: [[norm(b.t).split(' '), 6], [norm(b.a.map((x) => x[0]).join(' ')).split(' '), 5], [norm((b.k || []).join(' ')).split(' '), 2], [norm((b.c || []).join(' ').replace(/-/g, ' ')).split(' '), 1]],
        title: norm(b.t),
      });
    function build(books) { docs = books.map(doc); }
    function add(books) { for (const b of books) docs.push(doc(b)); }
    function run(q, filter) {
      const nq = norm(q);
      if (!nq) return [];
      let toks = nq.split(' ').filter((x) => !STOP.has(x));
      if (!toks.length) toks = nq.split(' ');
      const groups = toks.map(expand);
      const out = [];
      for (const d of docs) {
        if (filter && !filter(d.b)) continue;
        let score = 0, ok = true;
        for (let gi = 0; gi < groups.length; gi++) {
          const g = groups[gi], last = gi === groups.length - 1;
          let best = 0;
          for (const [tokens, w] of d.f) {
            for (const tk of tokens) {
              if (!tk) continue;
              for (const v of g) {
                let s = 0;
                if (tk === v) s = 1;
                else if (tk.startsWith(v) && (v.length >= 3 || last)) s = 0.8;
                else if (v.length >= 4 && tk.length >= 4 && lev1(tk, v)) s = 0.6;
                else if (v.length >= 5 && tk.includes(v)) s = 0.4;
                if (s * w > best) best = s * w;
              }
            }
          }
          if (!best) { ok = false; break; }
          score += best;
        }
        if (!ok) continue;
        if (d.title === nq) score += 8;
        else if (d.title.startsWith(nq)) score += 4;
        score += Math.log10(1 + d.b.p) * 0.9;
        out.push([score, d.b]);
      }
      out.sort((a, b) => b[0] - a[0]);
      return out.map((x) => x[1]);
    }
    return { build, add, run, norm };
  })();

  // ---------------------------------------------------------------- book helpers
  const coverUrl = (b) => (b.n && b.cv ? `https://www.gutenberg.org/cache/epub/${b.n}/pg${b.n}.cover.medium.jpg` : '');
  const bookHref = (b) => '#/book/' + encodeURIComponent(b.i);
  const sitePage = (b) => (b.x ? `/ebook/${b.n}/` : '/book/' + b.s + '/');
  function cover(b, opts) {
    const u = coverUrl(b);
    const typ = b.ty && b.ty !== 'book' ? `<span class="badge">${esc(b.ty)}</span>` : '';
    return `<div class="cover" style="--h:${b.h || hashOf(b.i) % 360}" aria-hidden="true">${u ? `<img alt="" ${opts && opts.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" src="${u}">` : ''}${typ}<span class="cover-t"${L(b.t)}>${esc(b.t)}</span><span class="cover-a"${L(b.auS)}>${esc(b.auS)}</span></div>`;
  }
  const card = (b) => `<a class="card" href="${bookHref(b)}">${cover(b)}<span class="bt"${L(b.t)}>${esc(b.t)}</span><span class="ba"${L(b.auS)}>${esc(b.auS)}</span></a>`;
  const shelf = (title, books, more) => (books.length ? `<section><div class="sec-head"><h2${L(title)}>${esc(title)}</h2>${more ? `<a href="${more}">${t('seeAll')} →</a>` : ''}</div><div class="shelf">${books.map(card).join('')}</div></section>` : '');
  const catName = (c) => (c ? (lang === 'bn' ? c.name.bn : c.name.en) : '');
  const catHref = (slug) => (slug === 'quran-islamic' ? '/quran/' : '#/category/' + slug);
  function wireCovers(root) {
    $$('.cover img', root).forEach((img) => {
      const ok = () => { if (img.naturalWidth > 2) img.classList.add('ok'); else img.classList.add('failed'); };
      if (img.complete) ok(); else { img.addEventListener('load', ok); img.addEventListener('error', () => img.classList.add('failed')); }
    });
  }
  const isSaved = (b) => !!store.get('bookmark', 'book:' + b.i);
  function toggleSave(b) {
    if (isSaved(b)) { store.remove('bookmark', 'book:' + b.i); toast(t('toastRemoved')); return false; }
    store.set('bookmark', 'book:' + b.i, { type: 'book', title: b.t, href: sitePage(b) });
    toast(t('toastSaved'));
    return true;
  }
  // Map a stored item (href like /book/<slug>/ or /read/?id=N) back to a catalogue book.
  function bookFromItem(it) {
    if (!DB) return null;
    const m = /^book:(.+)$/.exec(it.key);
    if (m && DB.byId.get(m[1])) return DB.byId.get(m[1]);
    const e = /^\/ebook\/(\d+)\/?$/.exec(it.value && it.value.href || '');
    if (e && DB.byId.get('pg-' + e[1])) return DB.byId.get('pg-' + e[1]);
    const r = /[?&]id=(\d+)/.exec(it.value && it.value.href || '');
    if (r) return DB.byId.get('pg-' + r[1]) || null;
    const s = /^\/book\/(.+?)\/?$/.exec(it.value && it.value.href || '');
    if (s) return DB.books.find((b) => b.s === s[1]) || null;
    return null;
  }
  const searchBox = (val, id) => `<form class="searchbox" role="search" data-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
    <label class="sr" for="${id}">${t('search')}</label><input id="${id}" name="q" type="search" value="${esc(val || '')}" placeholder="${esc(t('ph'))}" autocomplete="off" enterkeyhint="search" spellcheck="false">
    <button class="clear" type="button" aria-label="Clear" data-clear ${val ? '' : 'hidden'}>✕</button></form>`;
  function dailyPicks(n) {
    const pool = DB.books.filter((b) => b.ty === 'book' && ((b.cv && b.p > 50) || (b.bn && (b.f || []).length)));
    const d = new Date(), seed = d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate();
    let x = seed;
    const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
    const out = new Set();
    while (out.size < Math.min(n, pool.length)) out.add(pool[Math.floor(rnd() * pool.length)]);
    return [...out];
  }

  // ---------------------------------------------------------------- Book AI (free, /app/api/book)
  const AI = (function () {
    function inline(x) {
      x = esc(x);
      x = x.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
      return x;
    }
    function md(text) {
      const out = []; let list = null, para = [];
      const fp = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
      const fl = () => { if (list) { out.push('</' + list + '>'); list = null; } };
      for (const ln of text.replace(/\r/g, '').split('\n')) {
        let m;
        if (!ln.trim()) { fp(); fl(); continue; }
        if ((m = ln.match(/^\s*#{1,4}\s+(.*)$/))) { fp(); fl(); out.push('<h3>' + inline(m[1]) + '</h3>'); continue; }
        if ((m = ln.match(/^\s*[-*•]\s+(.*)$/))) { fp(); if (list !== 'ul') { fl(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
        if ((m = ln.match(/^\s*\d+[.)]\s+(.*)$/))) { fp(); if (list !== 'ol') { fl(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
        if ((m = ln.match(/^\s*\*\*([^*]+)\*\*:?\s*$/))) { fp(); fl(); out.push('<h3>' + esc(m[1].replace(/:$/, '')) + '</h3>'); continue; }
        fl(); para.push(ln.trim());
      }
      fp(); fl();
      return out.join('');
    }
    function split(text) {
      const i = text.search(/\n?\s*\**FOLLOWUPS:?\**/i);
      if (i < 0) return { body: text, f: [] };
      const f = text.slice(i).replace(/^\s*\**FOLLOWUPS:?\**\s*/i, '').split(/\s*\|\s*|\n+/).map((x) => x.replace(/^[-*\d.)\s]+/, '').trim()).filter((x) => x.length > 3).slice(0, 3);
      return { body: text.slice(0, i).trim(), f };
    }
    // Books named in **bold** in the answer, matched against the library catalogue.
    function libraryMatches(text, exclude) {
      const seen = new Set(), out = [];
      const titles = (text.match(/\*\*([^*]{2,90})\*\*/g) || []).map((x) => x.slice(2, -2).replace(/^["“'‘]|["”'’]$/g, '').trim());
      for (const raw of titles) {
        const tt = raw.split(/\s+(?:by|—|–|-)\s+|[,(:]/)[0].replace(/["“”]/g, '').trim();
        if (tt.length < 3 || /^(in one line|what it is about|main themes|style|why it matters|who will enjoy|if you like|spoiler|এক কথায়|বইটি কী নিয়ে|মূল বিষয়|লেখার ধরন|কেন গুরুত্বপূর্ণ|কার ভালো লাগবে|এটি ভালো লাগলে)/i.test(tt)) continue;
        const nt = Search.norm(tt);
        const hit = Search.run(tt).slice(0, 5).find((b) => { const bt = Search.norm(b.t); return bt === nt || bt.startsWith(nt + ' ') || bt.startsWith(nt) && nt.length > 8 || (nt.startsWith(bt) && bt.length > 6); });
        if (hit && !seen.has(hit.i) && hit !== exclude) { seen.add(hit.i); out.push(hit); }
        if (out.length >= 8) break;
      }
      return out;
    }
    async function ask(payload, onUpdate) {
      let text = '', meta = null, err = '';
      try {
        const r = await fetch('/app/api/book', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
        if (r.status === 429) { const j = await r.json().catch(() => ({})); throw new Error(j.message || 'busy'); }
        if (!r.ok || !r.body) throw new Error(lang === 'bn' ? 'এখন উত্তর দেওয়া গেল না। আবার চেষ্টা করুন।' : 'Could not answer right now. Please try again.');
        const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '', last = 0;
        for (;;) {
          const x = await reader.read(); if (x.done) break;
          buf += dec.decode(x.value, { stream: true });
          const parts = buf.split('\n\n'); buf = parts.pop();
          for (const block of parts) {
            const ev = (block.match(/^event: (.*)$/m) || [])[1], data = (block.match(/^data: (.*)$/m) || [])[1];
            if (!ev || !data) continue;
            let j; try { j = JSON.parse(data); } catch (e) { continue; }
            if (ev === 'meta') meta = j; else if (ev === 'delta') text += j.t; else if (ev === 'error') err = j.message;
          }
          if (text && Date.now() - last > 70) { last = Date.now(); onUpdate(text, false); }
        }
      } catch (e) { err = e.message || (lang === 'bn' ? 'ইন্টারনেট সংযোগ দেখুন।' : 'Please check your connection.'); }
      return { text, meta, err };
    }
    function speak(text, btn) {
      const ss = window.speechSynthesis;
      if (ss.speaking) { ss.cancel(); $$('[data-ai-listen]').forEach((b) => { b.textContent = t('aiListen'); }); return; }
      const bn = isBn(text), clean = text.replace(/[*#`|>]/g, ' ').replace(/\s+/g, ' ');
      const vs = ss.getVoices().filter((x) => (bn ? /^bn/i.test(x.lang) : /^en/i.test(x.lang)));
      if (bn && !vs.length) { btn.textContent = lang === 'bn' ? 'এই ডিভাইসে বাংলা ভয়েস নেই' : 'No Bangla voice on this device'; setTimeout(() => { btn.textContent = t('aiListen'); }, 2500); return; }
      const bits = clean.match(/[^.!?।]+[.!?।]*/g) || [clean];
      bits.forEach((s2, i) => { const u = new SpeechSynthesisUtterance(s2.trim()); if (vs[0]) u.voice = vs[0]; u.lang = bn ? 'bn-BD' : (vs[0] ? vs[0].lang : 'en-US'); if (i === bits.length - 1) u.onend = () => { btn.textContent = t('aiListen'); }; ss.speak(u); });
      btn.textContent = t('aiStop');
    }
    // A chat box: chips + input + answers. ctx: { book } or {}.
    function mount(root, ctx) {
      const log = $('[data-ailog]', root), form = $('[data-aiform]', root), input = form.elements.q, history = [];
      let busy = false;
      async function run(q) {
        q = (q || '').trim(); if (!q || busy) return;
        busy = true; input.value = ''; root.classList.add('ai-on');
        const u = document.createElement('div'); u.className = 'ai-q'; u.textContent = q; log.appendChild(u);
        const a = document.createElement('div'); a.className = 'ai-a'; a.innerHTML = `<div class="ai-think"><i></i><i></i><i></i> ${esc(t('aiThinking'))}</div>`; log.appendChild(a);
        a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        const payload = { q, lang, history: history.slice(-6) };
        if (ctx.book) { const b = ctx.book; payload.book = { t: b.t, a: b.auS, y: b.y || '', l: (b.l || []).map((x) => LANGNAME[x] || x).join(', '), k: b.k || [], c: (b.c || []).map((c) => catName(DB.catBy.get(c)) || c).join(', '), src: b.o === 'pg' ? 'Project Gutenberg' : b.o === 'bnws' ? 'Bangla Wikisource' : '' }; }
        const res = await AI.ask(payload, (txt) => { a.innerHTML = `<div class="ai-body"${L(txt)}>${md(split(txt).body)}<span class="ai-cursor"></span></div>`; });
        const parts = split(res.text);
        let html = parts.body ? `<div class="ai-body"${L(parts.body)}>${md(parts.body)}</div>` : '';
        if (res.err) html += `<div class="ai-err">${esc(res.err)}</div>`;
        const found = parts.body ? libraryMatches(parts.body, ctx.book) : [];
        if (!ctx.book && res.meta && res.meta.book && res.meta.book.title) {
          const nt = Search.norm(res.meta.book.title);
          const main = Search.run(res.meta.book.title + ' ' + (res.meta.book.author || '').split(' ').pop()).slice(0, 3).find((b) => Search.norm(b.t).startsWith(nt.slice(0, Math.max(6, Math.floor(nt.length * 0.7)))));
          if (main && !found.includes(main)) found.unshift(main);
        }
        if (found.length) html += `<div class="ai-found"><b>📚 ${esc(t('aiFind'))}</b><div class="shelf">${found.map(card).join('')}</div></div>`;
        const src = (res.meta && res.meta.sources) || [];
        if (src.length && parts.body) html += `<p class="ai-src">${esc(t('aiSrc'))}: ${src.map((x) => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t.replace(/^Wikipedia \(\w+\): /, 'Wikipedia: '))}</a>`).join(' · ')}</p>`;
        if (parts.f.length) html += `<div class="chips ai-fups">${parts.f.map((f) => `<button class="chip" type="button"${L(f)}>${esc(f)}</button>`).join('')}</div>`;
        if (parts.body) html += `<div class="ai-acts"><button type="button" data-ai-copy>${esc(t('aiCopy'))}</button>${'speechSynthesis' in window ? `<button type="button" data-ai-listen>${esc(t('aiListen'))}</button>` : ''}</div>`;
        a.innerHTML = html;
        wireCovers(a);
        $$('.ai-fups .chip', a).forEach((b) => b.addEventListener('click', () => run(b.textContent)));
        const cp = $('[data-ai-copy]', a);
        if (cp) cp.addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(parts.body.replace(/\*\*/g, '') + '\n\n— NIMONAS LIBRARY · nimonaslibrary.com/app/').then(() => { cp.textContent = t('aiCopied'); setTimeout(() => { cp.textContent = t('aiCopy'); }, 1500); }); });
        const ls = $('[data-ai-listen]', a);
        if (ls) ls.addEventListener('click', () => speak(parts.body, ls));
        if (parts.body) history.push({ role: 'user', content: q }, { role: 'assistant', content: parts.body.slice(0, 1800) });
        busy = false;
      }
      form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); });
      $$('[data-aichips] .chip', root).forEach((b) => b.addEventListener('click', () => run(b.textContent)));
      return run;
    }
    function box(title, sub, ph, chips, cls) {
      return `<section class="ai-card ${cls || ''}" data-ai>
  <div class="ai-head"><span class="ai-badge" aria-hidden="true">✨</span><div><h2>${esc(title)}</h2><p>${esc(sub)}</p></div></div>
  <div class="chips" data-aichips>${chips.map((c) => `<button class="chip" type="button"${L(c)}>${esc(c)}</button>`).join('')}</div>
  <div class="ai-log" data-ailog aria-live="polite"></div>
  <form class="ai-form" data-aiform autocomplete="off"><input name="q" type="text" maxlength="1200" placeholder="${esc(ph)}" aria-label="${esc(ph)}"><button type="submit" class="btn gold" aria-label="Ask">➤</button></form>
  <p class="ai-note">${esc(t('aiNote'))}</p>
</section>`;
    }
    return { ask, mount, box, md };
  })();

  // ---------------------------------------------------------------- views
  const scrollPos = new Map();
  const Views = {};

  Views.home = function () {
    const prog = store.list('progress').map((it) => ({ it, b: bookFromItem(it) })).slice(0, 10);
    const saved = store.list('bookmark').map(bookFromItem).filter(Boolean).slice(0, 18);
    const popular = DB.books.filter((b) => !b.bn && b.ty === 'book').sort((a, b) => b.p - a.p).slice(0, 24);
    const bangla = DB.books.filter((b) => b.bn && b.ty === 'book' && (b.l || []).includes('bn')).sort((a, b) => (b.p - a.p) || ((b.f || []).length - (a.f || []).length)).slice(0, 24);
    const cats = DB.cats.filter((c) => c.count > 0);
    const hints = lang === 'bn' ? ['রবীন্দ্রনাথ', 'নজরুল', 'Sherlock Holmes', 'ইতিহাস', 'কবিতা', 'Darwin'] : ['Sherlock Holmes', 'Tagore', 'Darwin', 'Pride and Prejudice', 'কবিতা', 'Philosophy'];
    return `
<div class="hero"><div class="hero-in">
  <p class="bn slogan" lang="en">${esc(t('heroBn'))}</p>
  <h1>${esc(t('heroEn'))}</h1>
  ${searchBox('', 'hq')}
  <div class="hints">${hints.map((h) => `<button type="button" data-q="${esc(h)}"${L(h)}>${esc(h)}</button>`).join('')}<button type="button" data-random>${esc(t('surprise'))}</button></div>
  <p class="stats">${esc(t('stats')(DB.books.length, DB.bnCount))}</p>
</div></div>
<a class="ai-banner" href="#/ask"><span class="ai-badge" aria-hidden="true">✨</span><span><b>${esc(t('aiBanner'))}</b><small>${esc(t('aiBannerS'))}</small></span><i aria-hidden="true">→</i></a>
${prog.length ? `<section><div class="sec-head"><h2>${t('cont')}</h2><a href="#/library">${t('seeAll')} →</a></div><ul class="rows">${prog.slice(0, 3).map(({ it, b }) => progressRow(it, b)).join('')}</ul></section>` : ''}
${shelf(t('saved'), saved, '#/library')}
${shelf(t('picks'), dailyPicks(16))}
${shelf(t('popular'), popular, '#/search?sort=pop&l=en')}
${shelf(t('bangla'), bangla, '#/search?l=bn')}
<section><div class="sec-head"><h2>${t('cats')}</h2><a href="#/categories">${t('seeAll')} →</a></div><div class="cats">${cats.slice(0, 8).map(catTile).join('')}</div></section>
<section><div class="sec-head"><h2>${t('islamic')}</h2></div><div class="tiles">
  <a class="tile" href="/quran/"><i>📖</i><span>${lang === 'bn' ? 'আল-কুরআন' : 'The Holy Quran'}</span></a>
  <a class="tile" href="/islamic/hadith/"><i>📜</i><span>${lang === 'bn' ? 'হাদিস লাইব্রেরি' : 'Hadith Library'}</span></a>
  <a class="tile" href="/islamic/tafsir/"><i>🕌</i><span>${lang === 'bn' ? 'তাফসির লাইব্রেরি' : 'Tafsir Library'}</span></a>
</div></section>
<section><div class="sec-head"><h2>${t('explore')}</h2></div><div class="tiles">
  <a class="tile" href="/journeys/"><i>🧭</i><span>${lang === 'bn' ? 'শিক্ষাযাত্রা' : 'Learning Journeys'}</span></a>
  <a class="tile" href="/explorer/"><i>🔭</i><span>${lang === 'bn' ? 'জ্ঞান অনুসন্ধান' : 'Knowledge Explorer'}</span></a>
  <a class="tile" href="/collections/"><i>📚</i><span>${lang === 'bn' ? 'সংকলন' : 'Collections'}</span></a>
  <a class="tile" href="/free-books-online/"><i>🌍</i><span>${lang === 'bn' ? 'অন্য বিনামূল্যের লাইব্রেরি' : 'Free Books Online'}</span></a>
</div></section>
${foot()}`;
  };
  Views.home.after = function () {
    $$('[data-q]', view).forEach((b) => b.addEventListener('click', () => go('#/search?q=' + encodeURIComponent(b.dataset.q))));
    $('[data-random]', view).addEventListener('click', () => {
      const pool = DB.books.filter((b) => b.ty === 'book');
      go(bookHref(pool[Math.floor(Math.random() * pool.length)]));
    });
  };

  function catTile(c) {
    return `<a class="cat" href="${catHref(c.slug)}" style="--h:${hashOf(c.slug) % 360}"><b${L(catName(c))}>${esc(catName(c))}</b><span${lang === 'bn' ? '' : ' lang="bn"'}>${esc(lang === 'bn' ? c.name.en : c.name.bn)}</span><small>${fmt(c.count)} ${t('books')}</small></a>`;
  }
  function progressRow(it, b) {
    const v = it.value || {};
    const pct = v.pct != null ? Math.max(0, Math.min(100, Math.round(v.pct))) : null;
    const pseudo = b || { i: it.key, t: v.title || '', auS: '', h: hashOf(it.key) % 360 };
    return `<li class="row">${cover(pseudo)}<a class="info" href="${esc(v.href || '#/')}"><b${L(v.title)}>${esc(v.title)}</b><span${L(pseudo.auS)}>${esc(pseudo.auS)}${pct != null ? ` · ${fmt(pct)}%` : ''}</span>${pct != null ? `<div class="progress"><i style="width:${pct}%"></i></div>` : ''}</a></li>`;
  }

  // ---- search
  const PAGE = 48;
  Views.search = function (p) {
    const q = p.get('q') || '', l = p.get('l') || 'all', sort = p.get('sort') || (q ? 'rel' : 'pop'), c = p.get('c') || '';
    return `<div class="sticky-search">${searchBox(q, 'sq')}
  <div class="toolbar">
    <div class="chips" role="group" aria-label="${t('lang')}">${[['all', t('all')], ['en', t('english')], ['bn', t('banglaL')]].map(([k, v]) => `<button type="button" class="chip" data-l="${k}" aria-pressed="${l === k}"${L(v)}>${esc(v)}</button>`).join('')}</div>
    <label class="sr" for="sc">${t('categories')}</label><select id="sc" data-c><option value="">${esc(t('allCats'))}</option>${DB.cats.map((x) => `<option value="${x.slug}" ${x.slug === c ? 'selected' : ''}>${esc(catName(x))}</option>`).join('')}</select>
    <label class="sr" for="ss">${t('sort')}</label><select id="ss" data-sort>${q ? `<option value="rel" ${sort === 'rel' ? 'selected' : ''}>★ ${lang === 'bn' ? 'প্রাসঙ্গিক' : 'Best match'}</option>` : ''}<option value="pop" ${sort === 'pop' ? 'selected' : ''}>${t('sPop')}</option><option value="az" ${sort === 'az' ? 'selected' : ''}>${t('sAz')}</option><option value="new" ${sort === 'new' ? 'selected' : ''}>${t('sNew')}</option></select>
  </div></div>
<div data-out></div>`;
  };
  Views.search.after = function (p) {
    const out = $('[data-out]', view);
    const state = { q: p.get('q') || '', l: p.get('l') || 'all', c: p.get('c') || '', sort: p.get('sort') || '' };
    let shown = PAGE, res = [];
    const filter = (b) => (state.l === 'all' || (state.l === 'bn' ? b.bn : !b.bn)) && (!state.c || (b.c || []).includes(state.c));
    const sorters = { pop: (a, b) => b.p - a.p, az: (a, b) => a.t.localeCompare(b.t, lang), new: (a, b) => (+b.n || 0) - (+a.n || 0) };
    function compute() {
      const sort = state.sort || (state.q ? 'rel' : 'pop');
      res = state.q.trim() ? Search.run(state.q, filter) : DB.books.filter(filter);
      if (sort !== 'rel' || !state.q.trim()) res = res.slice().sort(sorters[sort === 'rel' ? 'pop' : sort]);
      shown = PAGE; paint();
    }
    function paint() {
      const q = state.q.trim();
      const surahs = q ? surahMatches(q) : [];
      const cats = q ? DB.cats.filter((c) => Search.norm(c.name.en + ' ' + c.name.bn + ' ' + c.subcategories.join(' ')).includes(Search.norm(q))) : [];
      if (!res.length && !surahs.length) {
        out.innerHTML = `<div class="empty"><div class="ic">🔎</div><p>${esc(t('noRes')(q))}</p><p class="small">${t('noResTip')}</p><p><a class="btn gold" href="#/ask?q=${encodeURIComponent(q)}">${esc(t('aiNoRes')(q))}</a></p><p><a class="btn" href="/search/?q=${encodeURIComponent(q)}">${t('siteSearch')}</a></p></div>`;
        return;
      }
      out.innerHTML = `${cats.length ? `<div class="chips" style="margin-top:12px">${cats.map((c) => `<a class="chip" href="${catHref(c.slug)}">🗂 ${esc(catName(c))} <span class="n">${fmt(c.count)}</span></a>`).join('')}</div>` : ''}
${surahs.length ? `<section style="margin-top:14px"><ul class="rows">${surahs.slice(0, 4).map((s) => `<li class="row"><a class="info" href="/quran/${s.n}/"><span class="kind">${t('surah')} ${fmt(s.n)}</span><b>${esc(s.tr)} <span lang="ar" dir="rtl">${esc(s.ar)}</span></b><span>${esc(s.en)} · ${fmt(s.v)} ${t('ayahs')}</span></a></li>`).join('')}</ul></section>` : ''}
<p class="result-count">${esc(t('results')(res.length))}${q ? ` · <a href="/search/?q=${encodeURIComponent(q)}">${t('siteSearch')}</a>` : ''}</p>
<div class="grid">${res.slice(0, shown).map(card).join('')}</div>
${res.length > shown ? `<p style="text-align:center;margin-top:20px"><button class="btn" type="button" data-more>${t('more2')}</button></p>` : ''}`;
      wireCovers(out);
      const more = $('[data-more]', out);
      if (more) {
        more.addEventListener('click', () => { shown += PAGE; paint(); });
        if ('IntersectionObserver' in window) { const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); shown += PAGE; paint(); } }, { rootMargin: '600px' }); io.observe(more); }
      }
    }
    const sync = () => { const u = new URLSearchParams(); if (state.q) u.set('q', state.q); if (state.l !== 'all') u.set('l', state.l); if (state.c) u.set('c', state.c); if (state.sort) u.set('sort', state.sort); history.replaceState(null, '', '#/search' + (u.toString() ? '?' + u : '')); };
    const input = $('#sq', view);
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.q = input.value; if (!state.q && state.sort === 'rel') state.sort = ''; sync(); compute(); }, 140);
    });
    $$('[data-l]', view).forEach((b) => b.addEventListener('click', () => { state.l = b.dataset.l; $$('[data-l]', view).forEach((x) => x.setAttribute('aria-pressed', x === b)); sync(); compute(); }));
    $('[data-c]', view).addEventListener('change', (e) => { state.c = e.target.value; sync(); compute(); });
    $('[data-sort]', view).addEventListener('change', (e) => { state.sort = e.target.value; sync(); compute(); });
    if (!state.q && matchMedia('(min-width: 700px)').matches) input.focus();
    compute();
    onExtra = () => { if (out.isConnected) { const n = shown; compute(); if (n > PAGE) { shown = n; paint(); } } };
    loadExtra();
  };
  let onExtra = null;
  addEventListener('nimonas:extra', () => { if (onExtra) onExtra(); });
  // Surahs are shown only when the query names one ("surah yasin", "সূরা 36", "al-baqara").
  function surahMatches(q) {
    const KW = /(surah|sura|সূরা|সুরা|quran|koran|কুরআন)/g;
    const n = Search.norm(q), flat = (s) => Search.norm(s).replace(/ /g, '').replace(/^a[ln]/, '').replace(/[aeiouyh-]/g, '').replace(/(.)\1+/g, '$1');
    const plain = (s) => Search.norm(s).replace(/ /g, '').replace(/^a[ln]/, '');
    const asked = KW.test(n);
    const rest = n.replace(KW, '').trim();
    if (asked && !rest) return DB.surahs.slice(0, 4);
    if (asked && /^\d+$/.test(rest)) return DB.surahs.filter((s) => String(s.n) === rest);
    const r = flat(rest);
    if (!asked) return plain(rest).length >= 4 ? DB.surahs.filter((s) => plain(s.tr) === plain(rest)) : [];
    if (r.length < 2) return [];
    const exact = DB.surahs.filter((s) => flat(s.tr) === r || flat(s.en) === r);
    return exact.length ? exact : DB.surahs.filter((s) => flat(s.tr).includes(r) || flat(s.en).includes(r));
  }

  // ---- categories
  Views.categories = function () {
    return `<h1>${t('categories')}</h1><div class="cats">${DB.cats.filter((c) => c.count > 0).map(catTile).join('')}</div>${foot()}`;
  };
  Views.category = function (p, slug) {
    const c = DB.catBy.get(slug);
    if (!c) return notFound();
    const subs = c.subcategories || [];
    return `<h1${L(catName(c))}>${esc(catName(c))}</h1><p class="muted small"${lang === 'bn' ? '' : ' lang="bn"'}>${esc(lang === 'bn' ? c.name.en : c.name.bn)} · ${fmt(c.count)} ${t('books')}</p>
<div class="chips" style="margin:12px 0">${subs.map((s) => `<a class="chip" href="#/search?q=${encodeURIComponent(s)}&c=${slug}">${esc(s)}</a>`).join('')}</div>
<div data-catgrid></div>`;
  };
  Views.category.after = function (p, slug) {
    const box = $('[data-catgrid]', view);
    if (!box) return;
    const all = DB.books.filter((b) => (b.c || []).includes(slug));
    const state = { l: 'all', sort: 'pop' };
    let shown = PAGE;
    const paint = () => {
      let list = all.filter((b) => state.l === 'all' || (state.l === 'bn' ? b.bn : !b.bn));
      list = list.slice().sort(state.sort === 'az' ? (a, b) => a.t.localeCompare(b.t, lang) : state.sort === 'new' ? (a, b) => (+b.n || 0) - (+a.n || 0) : (a, b) => b.p - a.p);
      box.innerHTML = `<div class="toolbar"><div class="chips">${[['all', t('all')], ['en', t('english')], ['bn', t('banglaL')]].map(([k, v]) => `<button type="button" class="chip" data-l="${k}" aria-pressed="${state.l === k}">${esc(v)}</button>`).join('')}</div>
<select data-sort aria-label="${t('sort')}"><option value="pop">${t('sPop')}</option><option value="az" ${state.sort === 'az' ? 'selected' : ''}>${t('sAz')}</option><option value="new" ${state.sort === 'new' ? 'selected' : ''}>${t('sNew')}</option></select></div>
<p class="result-count">${esc(t('results')(list.length))}</p><div class="grid">${list.slice(0, shown).map(card).join('')}</div>
${list.length > shown ? `<p style="text-align:center;margin-top:20px"><button class="btn" data-more type="button">${t('more2')}</button></p>` : ''}`;
      wireCovers(box);
      $$('[data-l]', box).forEach((b) => b.addEventListener('click', () => { state.l = b.dataset.l; shown = PAGE; paint(); }));
      $('[data-sort]', box).addEventListener('change', (e) => { state.sort = e.target.value; shown = PAGE; paint(); });
      const more = $('[data-more]', box);
      if (more) more.addEventListener('click', () => { const y = scrollY; shown += PAGE; paint(); scrollTo(0, y); });
    };
    paint();
  };

  // ---- book
  Views.book = function (p, id) {
    const b = DB.byId.get(id);
    if (!b) return notFound();
    const f = b.f || [];
    const G = b.n ? `https://www.gutenberg.org/ebooks/${b.n}` : '';
    const acts = [];
    if (b.n && b.ty === 'book') {
      acts.push(`<a class="btn gold" href="/read/?id=${b.n}" data-track="reader">${t('readReader')}<small>${t('readReaderS')}</small></a>`);
      acts.push(`<a class="btn" href="${G}.html.images" target="_blank" rel="noopener external" data-track="read">${t('readOnline')}<small>${t('readOnlineS')}</small></a>`);
      if (f.includes('EPUB')) acts.push(`<a class="btn" href="${G}.epub3.images" rel="noopener external" data-track="download">⬇ ${t('epub')}<small>Phones, tablets, e-readers</small></a>`);
      if (f.includes('Kindle (KF8)')) acts.push(`<a class="btn" href="${G}.kf8.images" rel="noopener external" data-track="download">⬇ ${t('kindle')}<small>Kindle (KF8)</small></a>`);
      if (f.includes('Plain text (UTF-8)')) acts.push(`<a class="btn" href="${G}.txt.utf-8" target="_blank" rel="noopener external" data-track="download">⬇ ${t('txt')}<small>UTF-8</small></a>`);
    } else {
      acts.push(`<a class="btn gold" href="${sitePage(b)}" data-track="read">${t('readDl')}<small>${b.o === 'bnws' ? t('readDlS') : esc(f.join(' · ') || 'NIMONAS LIBRARY')}</small></a>`);
    }
    acts.push(`<button class="btn ${isSaved(b) ? 'on' : ''}" type="button" data-save>${isSaved(b) ? t('savedBtn') : t('save')}</button>`);
    acts.push(`<button class="btn" type="button" data-share>↗ ${t('share')}</button>`);
    const authors = (b.a || []).map((x) => `<a href="#/search?q=${encodeURIComponent(x[0])}"${L(x[0])}>${esc(x[0])}</a>${x[1] ? ' <span class="muted small">(' + (lang === 'bn' ? 'সহযোগী' : 'contributor') + ')</span>' : ''}`).join(', ');
    const rights = { public_domain: t('pd'), free_to_read: t('free'), cc: t('cc') }[b.rt] || '';
    const more = DB.books.filter((x) => x !== b && b.au.length && x.au.some((a) => b.au.includes(a))).sort((a, c) => c.p - a.p).slice(0, 18);
    const subj = new Set(b.k || []);
    const sim = DB.books.filter((x) => x !== b && !more.includes(x) && x.bn === b.bn && (x.k || []).some((k) => subj.has(k))).sort((a, c) => c.p - a.p).slice(0, 18);
    const simFallback = sim.length >= 6 ? sim : sim.concat(DB.books.filter((x) => x !== b && !more.includes(x) && !sim.includes(x) && x.bn === b.bn && (x.c || [])[0] === (b.c || [])[0]).sort((a, c) => c.p - a.p).slice(0, 18 - sim.length));
    document.title = `${b.t} | NIMONAS LIBRARY App`;
    return `<article class="book">
  <div>${cover(b, { eager: true })}</div>
  <div>
    <h1${L(b.t)}>${esc(b.t)}</h1>
    <p class="by">${t('by') ? t('by') + ' ' : ''}${authors || '—'}</p>
    <div class="actions">${acts.join('')}</div>
    <p><a href="${sitePage(b)}">${t('fullPage')} →</a></p>
    <dl class="meta">
      <dt>${t('lang')}</dt><dd>${(b.l || []).map((x) => LANGNAME[x] || x).join(', ') || '—'}</dd>
      ${(b.k || []).length ? `<dt>${t('subjects')}</dt><dd><div class="chips">${b.k.slice(0, 10).map((k) => { const s = k.split(' -- ')[0]; return `<a class="chip" href="#/search?q=${encodeURIComponent(s)}"${L(k)}>${esc(k)}</a>`; }).join('')}</div></dd>` : ''}
      ${(b.c || []).length ? `<dt>${t('cat')}</dt><dd>${b.c.map((c) => `<a href="${catHref(c)}">${esc(catName(DB.catBy.get(c)) || c)}</a>`).join(', ')}</dd>` : ''}
      ${f.length ? `<dt>${t('formats')}</dt><dd>${esc(f.join(' · '))}</dd>` : ''}
      ${b.y ? `<dt>${t('year')}</dt><dd>${esc(b.y)}${b.o === 'pg' ? ' <span class="muted small">(Project Gutenberg)</span>' : ''}</dd>` : ''}
      ${rights ? `<dt>${t('rights')}</dt><dd>${esc(rights)}</dd>` : ''}
      <dt>${t('source')}</dt><dd>${b.o === 'pg' ? `<a href="${G}" target="_blank" rel="noopener">Project Gutenberg #${b.n}</a>` : b.o === 'bnws' ? `<a href="${sitePage(b)}">উইকিসংকলন · Bangla Wikisource</a>` : 'NIMONAS LIBRARY'}</dd>
    </dl>
  </div>
</article>
${AI.box(t('aiTitle'), t('aiSub'), t('aiPh'), t('aiChips'))}
${shelf(t('moreBy') + ' ' + (b.au[0] || ''), more)}
${shelf(t('similar'), simFallback)}
${foot()}`;
  };
  Views.book.after = function (p, id) {
    const b = DB.byId.get(id);
    if (!b) return;
    const sv = $('[data-save]', view);
    sv.addEventListener('click', () => { const on = toggleSave(b); sv.textContent = on ? t('savedBtn') : t('save'); sv.classList.toggle('on', on); });
    $('[data-share]', view).addEventListener('click', async () => {
      const url = location.origin + sitePage(b);
      const data = { title: b.t, text: `${b.t}${b.auS ? ' — ' + b.auS : ''} · NIMONAS LIBRARY`, url };
      try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { prompt('Link', url); }
    });
    $$('[data-track]', view).forEach((a) => a.addEventListener('click', () => track(a.dataset.track, b.i)));
    const aiRoot = $('[data-ai]', view); if (aiRoot) AI.mount(aiRoot, { book: b });
    // remember as opened (history kind, same shape as the site's reader)
    store.set('history', 'app:' + b.i, { title: b.t, href: sitePage(b) });
    const h = store.list('history'); h.slice(100).forEach((i) => store.remove('history', i.key));
  };

  // ---- ask about any book
  Views.ask = function () {
    document.title = (lang === 'bn' ? 'বই নিয়ে এআই' : 'Ask about any book') + ' | NIMONAS LIBRARY';
    return `<div class="ask-hero"><h1>✨ ${esc(t('askAny'))}</h1><p>${esc(t('askAnySub'))}</p></div>
${AI.box(t('askAny'), t('aiSub'), t('askAnyPh'), t('askAnyEx'), 'ai-page')}
${foot()}`;
  };
  Views.ask.after = function (p) {
    const root = $('[data-ai]', view); const run = AI.mount(root, {});
    const q = p.get('q'); if (q) { run(q); history.replaceState(null, '', '#/ask'); } else if (matchMedia('(min-width:700px)').matches) $('[data-aiform] input', root).focus();
  };

  // ---- library
  Views.library = function () {
    const prog = store.list('progress');
    const saved = store.list('bookmark');
    const hist = store.list('history').slice(0, 30);
    const row = (it, kind) => {
      const b = bookFromItem(it), v = it.value || {};
      const pseudo = b || { i: it.key, t: v.title || '', auS: '', h: hashOf(it.key) % 360 };
      const href = b && kind !== 'progress' ? bookHref(b) : (v.href || '#/');
      return `<li class="row">${cover(pseudo)}<a class="info" href="${esc(href)}">${v.type && v.type !== 'book' ? `<span class="kind">${esc(v.type)}</span>` : ''}<b${L(v.title)}>${esc(v.title)}</b><span${L(pseudo.auS)}>${esc(pseudo.auS || new Date(it.at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB'))}</span>
      ${kind === 'progress' && v.pct != null ? `<div class="progress"><i style="width:${Math.round(Math.min(100, v.pct))}%"></i></div>` : ''}</a>
      ${kind === 'bookmark' ? `<button class="x" type="button" aria-label="${t('remove')}" data-del="${esc(it.key)}">✕</button>` : ''}</li>`;
    };
    return `<h1>${t('library')}</h1><p class="note">${esc(t('libNote'))} <a href="/account/">${t('signIn')}</a></p>
<section><div class="sec-head"><h2>${t('progress')}</h2></div>${prog.length ? `<ul class="rows">${prog.map((i) => row(i, 'progress')).join('')}</ul>` : `<p class="muted small">${t('noProg')}</p>`}</section>
<section><div class="sec-head"><h2>${t('saved')} <span class="muted small">${saved.length ? fmt(saved.length) : ''}</span></h2></div>${saved.length ? `<ul class="rows">${saved.map((i) => row(i, 'bookmark')).join('')}</ul>` : `<div class="empty"><div class="ic">☆</div><p>${t('noSaved')}</p><a class="btn green" href="#/search">${t('search')}</a></div>`}</section>
${hist.length ? `<section><div class="sec-head"><h2>${t('history')}</h2><button class="link-btn" type="button" data-clearh>${t('clearH')}</button></div><ul class="rows">${hist.map((i) => row(i, 'history')).join('')}</ul></section>` : ''}
${foot()}`;
  };
  Views.library.after = function () {
    $$('[data-del]', view).forEach((b) => b.addEventListener('click', () => { store.remove('bookmark', b.dataset.del); toast(t('toastRemoved')); render(); }));
    const ch = $('[data-clearh]', view);
    if (ch) ch.addEventListener('click', () => { store.list('history').forEach((i) => store.remove('history', i.key)); render(); });
  };

  // ---- more / settings
  Views.more = function () {
    const sw = (k, label, sub) => `<button type="button" role="switch" data-set="${k}" aria-checked="${document.documentElement.classList.contains(k)}"><span class="lbl">${label}${sub ? `<small>${sub}</small>` : ''}</span><span class="switch"></span></button>`;
    return `<h1>${t('more')}</h1>
<section style="margin-top:12px" data-install></section>
<section><div class="sec-head"><h2>${t('settings')}</h2></div><div class="list">
  <button type="button" data-applang><span class="lbl">${t('appLang')}<small>${lang === 'bn' ? 'বাংলা' : 'English'}</small></span><span class="chip">${lang === 'bn' ? 'English' : 'বাংলা'}</span></button>
  ${sw('dark', t('dark'), t('darkS'))}${sw('lowbw', t('lowbw'), t('lowbwS'))}${sw('contrast', t('contrast'))}
  <button type="button" data-refresh><span class="lbl">${t('offlineData')}<small data-size>${esc(t('offlineDataS')(''))}</small></span><span class="chip">${t('refresh')}</span></button>
</div></section>
<section><div class="sec-head"><h2>NIMONAS LIBRARY</h2></div><div class="list">
  <a href="#/ask"><span class="lbl">✨ ${t('askAny')}</span>›</a>
  <a href="/"><span class="lbl">🌐 ${t('website')}</span>›</a>
  <a href="/library/"><span class="lbl">🔖 ${t('library')} (website)</span>›</a>
  <a href="/account/"><span class="lbl">👤 ${t('signIn')}</span>›</a>
  <a href="/about/"><span class="lbl">ℹ️ ${t('about')}</span>›</a>
  <a href="/about/report/"><span class="lbl">⚑ ${t('report')}</span>›</a>
  <a href="/advertise/"><span class="lbl">📣 ${t('advertise')}</span>›</a>
</div></section>
${foot()}`;
  };
  Views.more.after = function () {
    paintInstall();
    $('[data-applang]', view).addEventListener('click', () => setLang(lang === 'bn' ? 'en' : 'bn'));
    $$('[data-set]', view).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.set, on = document.documentElement.classList.toggle(k);
      setting(k, on ? '1' : '0'); b.setAttribute('aria-checked', on);
      if (k === 'dark') $('meta[name="theme-color"]').content = on ? '#0f2a21' : '#173d31';
    }));
    const sizeEl = $('[data-size]', view);
    if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((e) => { sizeEl.textContent = t('offlineDataS')(`(${(e.usage / 1048576).toFixed(1)} MB)`); }).catch(() => {});
    $('[data-refresh]', view).addEventListener('click', async () => {
      try {
        if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter((k) => k.startsWith('nimonas-app-data')).map((k) => caches.delete(k))); }
        dbPromise = null; extraPromise = null; DB = null; await loadDB(); await loadExtra(); toast(t('updated'));
      } catch (e) { toast(t('loadFail')); }
    });
  };

  function foot() {
    return `<footer class="app-foot"><p>NIMONAS LIBRARY · <a href="/">nimonaslibrary.com</a> · <a href="/about/">${t('about')}</a></p><p class="slogan" lang="en">READ</p></footer>`;
  }
  function notFound() { return `<div class="empty"><div class="ic">📕</div><p>${t('notFound')}</p><a class="btn green" href="#/">${t('home')}</a></div>`; }

  // ---------------------------------------------------------------- install
  let deferredPrompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; paintInstall(); });
  addEventListener('appinstalled', () => { deferredPrompt = null; paintInstall(); });
  function paintInstall() {
    const box = $('[data-install]', view);
    if (!box) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let sub = t('installS'), btn = '';
    if (standalone()) sub = t('installed');
    else if (deferredPrompt) btn = `<button class="btn gold" type="button" data-inst>${t('installBtn')}</button>`;
    else sub += ' ' + (ios ? t('ios') : t('otherBrowser'));
    box.innerHTML = `<div class="install-card"><img src="/app/icons/icon-192.png" alt="" width="52" height="52"><div><b>${t('install')}</b><p>${esc(sub)}</p></div>${btn}</div>`;
    const ib = $('[data-inst]', box);
    if (ib) ib.addEventListener('click', async () => { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; paintInstall(); });
  }

  // ---------------------------------------------------------------- router
  function parse() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || 'home', arg: parts.slice(1).join('/'), params: new URLSearchParams(qs || '') };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  let lastKey = '';
  async function render() {
    const r = parse();
    const tab = { home: 'home', search: 'search', categories: 'categories', category: 'categories', library: 'library', more: 'more', book: '' }[r.name];
    $$('.tabs a').forEach((a) => (a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const key = r.name + '/' + r.arg;
    if (lastKey) scrollPos.set(lastKey, scrollY);
    const V = Views[r.name] || Views.home;
    if (!DB) {
      view.innerHTML = '<div class="loading"><span class="spin"></span></div>';
      try { await loadDB(); } catch (e) {
        view.innerHTML = `<div class="empty"><div class="ic">📡</div><p>${t('loadFail')}</p><button class="btn green" type="button" data-retry>${t('retry')}</button></div>`;
        $('[data-retry]', view).addEventListener('click', render);
        return;
      }
    }
    if (r.name === 'book' && !(DB.byId.get(r.arg) && !DB.byId.get(r.arg).x) ) {
      if (!DB.byId.get(r.arg) || !DB.byId.get(r.arg).det) view.innerHTML = '<div class="loading"><span class="spin"></span></div>';
      const b = await findBook(r.arg);
      if (b) await loadDetails(b);
      if (location.hash.replace(/^#\/?/, '').split('?')[0] !== ('book/' + encodeURIComponent(r.arg))) return; // moved on meanwhile
    }
    document.title = 'NIMONAS LIBRARY App';
    view.innerHTML = V(r.params, r.arg);
    wireCovers(view);
    wireSearchForms();
    if (V.after) V.after(r.params, r.arg);
    const same = key === lastKey;
    lastKey = key;
    if (!same) {
      const y = scrollPos.get(key);
      requestAnimationFrame(() => scrollTo(0, (r.name !== 'search' && y) || 0));
      if (r.name !== 'search') view.focus({ preventScroll: true });
    }
  }
  function wireSearchForms() {
    $$('[data-search]', view).forEach((f) => {
      const input = f.elements.q, clear = $('[data-clear]', f);
      input.addEventListener('input', () => { clear.hidden = !input.value; });
      clear.addEventListener('click', () => { input.value = ''; clear.hidden = true; input.dispatchEvent(new Event('input')); input.focus(); });
      f.addEventListener('submit', (e) => {
        e.preventDefault(); input.blur();
        if (input.id !== 'sq') go('#/search?q=' + encodeURIComponent(input.value.trim()));
      });
    });
  }
  function setLang(l) {
    lang = l; setting('app-lang', l);
    document.documentElement.lang = l; document.documentElement.dataset.lang = l;
    paintChrome(); render();
  }
  function paintChrome() {
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    $('#langBtn').textContent = t('langBtn');
    $('#langBtn').setAttribute('aria-label', lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন');
  }
  function paintOnline() { const o = $('#offline'); o.hidden = navigator.onLine; o.textContent = t('offline'); }

  $('#langBtn').addEventListener('click', () => setLang(lang === 'bn' ? 'en' : 'bn'));
  addEventListener('hashchange', render);
  addEventListener('online', paintOnline);
  addEventListener('offline', paintOnline);
  // the site may change saved books in another tab
  addEventListener('storage', (e) => { if (e.key === KEY && /^(library|home)$/.test(parse().name)) render(); });
  // keyboard: "/" focuses search
  addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); const i = $('[data-search] input', view); if (i) i.focus(); else go('#/search'); }
  });

  if ($('meta[name="theme-color"]') && document.documentElement.classList.contains('dark')) $('meta[name="theme-color"]').content = '#0f2a21';
  paintChrome(); paintOnline(); render();

  // ---------------------------------------------------------------- service worker (scope /app/ only: never affects the website)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw && nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) toast(t('update'), { label: t('reload'), run: () => location.reload() });
          });
        });
      }).catch(() => {});
    });
  }
})();
