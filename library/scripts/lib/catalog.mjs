// Turns source catalogues into NIMONAS resource records.
// Only facts present in the source are kept; nothing is invented
// (no descriptions, page counts, ratings or download numbers).
import { readFileSync } from 'node:fs';

export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

export const slugify = (s) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'item';

// The 20 NIMONAS discovery categories.
export const CATEGORIES = [
  ['quran-islamic', 'Quran & Islamic Knowledge', 'কুরআন ও ইসলামি জ্ঞান', 'القرآن والمعرفة الإسلامية', ['Quran', 'Tafsir', 'Hadith', 'Seerah', 'Fiqh', 'Islamic History']],
  ['literature-fiction', 'Literature & Fiction', 'সাহিত্য ও কথাসাহিত্য', 'الأدب والروايات', ['Novels', 'Short Stories', 'Poetry', 'Drama', 'Adventure', 'Mystery & Crime', 'Science Fiction & Fantasy', 'Humour']],
  ['science-technology', 'Science & Technology', 'বিজ্ঞান ও প্রযুক্তি', 'العلوم والتقنية', ['Biology', 'Physics', 'Chemistry', 'Earth Sciences', 'Astronomy', 'Computing']],
  ['history-civilisation', 'History & Civilisation', 'ইতিহাস ও সভ্যতা', 'التاريخ والحضارة', ['Ancient', 'Medieval', 'Early Modern', 'Modern', 'Warfare', 'Americas', 'Britain & Europe']],
  ['philosophy-psychology', 'Philosophy & Psychology', 'দর্শন ও মনোবিজ্ঞান', 'الفلسفة وعلم النفس', ['Ethics', 'Logic', 'Political Philosophy', 'Psychology']],
  ['business-economics', 'Business & Economics', 'ব্যবসা ও অর্থনীতি', 'الأعمال والاقتصاد', ['Economics', 'Commerce', 'Finance']],
  ['education-learning', 'Education & Learning', 'শিক্ষা ও শিখন', 'التعليم والتعلّم', ['Teaching', 'Study Skills', 'How-to']],
  ['mathematics-statistics', 'Mathematics & Statistics', 'গণিত ও পরিসংখ্যান', 'الرياضيات والإحصاء', ['Arithmetic', 'Geometry', 'Algebra', 'Statistics']],
  ['medicine-health', 'Medicine & Health', 'চিকিৎসা ও স্বাস্থ্য', 'الطب والصحة', ['Medicine', 'Public Health', 'Nutrition']],
  ['law-politics', 'Law & Politics', 'আইন ও রাজনীতি', 'القانون والسياسة', ['Law', 'Government', 'Political Writing', 'Sociology']],
  ['religion-spirituality', 'Religion & Spirituality', 'ধর্ম ও আধ্যাত্মিকতা', 'الدين والروحانية', ['Scripture', 'Theology', 'Comparative Religion', 'Mythology']],
  ['languages-linguistics', 'Languages & Linguistics', 'ভাষা ও ভাষাবিজ্ঞান', 'اللغات واللسانيات', ['Grammar', 'Dictionaries', 'Writing']],
  ['arts-culture', 'Arts & Culture', 'শিল্প ও সংস্কৃতি', 'الفنون والثقافة', ['Art', 'Music', 'Architecture', 'Sports & Hobbies']],
  ['biography', 'Biography & Autobiography', 'জীবনী ও আত্মজীবনী', 'السير والتراجم', ['Biography', 'Autobiography', 'Memoirs', 'Letters']],
  ['children-young-readers', 'Children & Young Readers', 'শিশু ও কিশোর', 'الأطفال واليافعون', ['Picture Books', 'Fairy Tales', 'Young Adult']],
  ['geography-travel', 'Geography & Travel', 'ভূগোল ও ভ্রমণ', 'الجغرافيا والرحلات', ['Travel Writing', 'Exploration', 'Geography']],
  ['engineering', 'Engineering', 'প্রকৌশল', 'الهندسة', ['Civil', 'Mechanical', 'Electrical', 'Technology']],
  ['environment-nature', 'Environment & Nature', 'পরিবেশ ও প্রকৃতি', 'البيئة والطبيعة', ['Nature', 'Animals', 'Gardening', 'Agriculture']],
  ['research-academic', 'Research & Academic Publications', 'গবেষণা ও একাডেমিক প্রকাশনা', 'البحوث والمنشورات الأكاديمية', ['Research Papers', 'Reports', 'Textbooks', 'Datasets']],
  ['encyclopedias-reference', 'Encyclopedias & Reference', 'বিশ্বকোষ ও রেফারেন্স', 'الموسوعات والمراجع', ['Encyclopedias', 'Dictionaries', 'Almanacs']],
].map(([slug, en, bn, ar, subs]) => ({ slug, name: { en, bn, ar }, subcategories: subs }));

// Library of Congress Classification -> NIMONAS category (first match wins).
const LOCC = [
  [/^BP/, 'quran-islamic'], [/^B[L-X]/, 'religion-spirituality'], [/^BF/, 'philosophy-psychology'], [/^B/, 'philosophy-psychology'],
  [/^A/, 'encyclopedias-reference'], [/^Z/, 'encyclopedias-reference'],
  [/^C[T]/, 'biography'], [/^[CDEF]/, 'history-civilisation'],
  [/^GV/, 'arts-culture'], [/^G[EF]/, 'environment-nature'], [/^G/, 'geography-travel'],
  [/^H[B-J]/, 'business-economics'], [/^H/, 'law-politics'], [/^[JK]/, 'law-politics'],
  [/^L/, 'education-learning'], [/^[MN]/, 'arts-culture'],
  [/^PZ/, 'children-young-readers'], [/^P[A-M]$/, 'languages-linguistics'], [/^P/, 'literature-fiction'],
  [/^QA/, 'mathematics-statistics'], [/^Q/, 'science-technology'], [/^R/, 'medicine-health'],
  [/^S/, 'environment-nature'], [/^T/, 'engineering'], [/^[UV]/, 'history-civilisation'],
];
// Project Gutenberg "Category:" bookshelves -> NIMONAS category.
const SHELF = [
  [/Children|Young Adult/, 'children-young-readers'], [/Biograph/, 'biography'], [/Mathematics/, 'mathematics-statistics'],
  [/Research Methods|Statistics/, 'mathematics-statistics'], [/Science -|Science$/, 'science-technology'],
  [/Engineering/, 'engineering'], [/Health|Medicine|Psychiatry/, 'medicine-health'], [/Economics|Business/, 'business-economics'],
  [/Philosophy/, 'philosophy-psychology'], [/Religio/, 'religion-spirituality'], [/Mythology/, 'religion-spirituality'],
  [/History/, 'history-civilisation'], [/Politics|Law|Sociology/, 'law-politics'], [/Teaching|Education|How To/, 'education-learning'],
  [/Encyclopedias|Dictionaries|Reference/, 'encyclopedias-reference'], [/Language|Journalism/, 'languages-linguistics'],
  [/Travel/, 'geography-travel'], [/Art|Music|Sports|Architecture/, 'arts-culture'], [/Nature|Environment|Agricultur/, 'environment-nature'],
  [/Reports|Conference/, 'research-academic'],
  [/Novels|Literature|Poetry|Short Stories|Plays|Romance|Adventure|Humour|Crime|Science-Fiction|Classics/, 'literature-fiction'],
];

const LANG_NAMES = { en: 'English', la: 'Latin', fr: 'French', it: 'Italian', es: 'Spanish', de: 'German', bn: 'Bengali', ar: 'Arabic' };
export const langName = (c) => LANG_NAMES[c] || c;

// "Marx, Karl, 1818-1883" -> { name: "Karl Marx", sort: "Marx, Karl", dates: "1818-1883" }
export function parseAgent(raw) {
  let s = raw.trim();
  let role = 'author';
  const m = s.match(/\[([^\]]+)\]\s*$/);
  if (m) { role = m[1].toLowerCase(); s = s.slice(0, m.index).trim(); }
  const dm = s.match(/,\s*((?:active |approximately )?[0-9?]{1,4}\??(?: B\.C\.)?\s*-\s*(?:[0-9?]{1,4}\??(?: B\.C\.)?)?|active .+|[0-9]{1,4}(?: B\.C\.)?-)$/);
  let dates = '';
  if (dm) { dates = dm[1].trim(); s = s.slice(0, dm.index).trim(); }
  const sort = s;
  const parts = s.split(',').map((x) => x.trim()).filter(Boolean);
  let name = s;
  if (parts.length >= 2) {
    // "Wells, H. G. (Herbert George)" -> "H. G. Wells"
    const given = parts.slice(1).join(' ').replace(/\s*\([^)]*\)/g, '').trim();
    name = `${given} ${parts[0]}`.trim();
  }
  return { name, sort, dates, role, slug: slugify(name + (dates ? '-' + dates.replace(/[^0-9]/g, '').slice(0, 4) : '')) };
}

export function loadGutenberg(file) {
  const rows = parseCSV(readFileSync(file, 'utf8'));
  return rows.map((r) => {
    const id = Number(r['Text#']);
    const agents = r.Authors ? r.Authors.split(/;\s*/).filter(Boolean).map(parseAgent) : [];
    const subjects = r.Subjects ? r.Subjects.split(/;\s*/).filter(Boolean) : [];
    const shelves = r.Bookshelves ? r.Bookshelves.split(/;\s*/).filter(Boolean) : [];
    const locc = r.LoCC ? r.LoCC.split(/;\s*/).filter(Boolean) : [];
    const languages = r.Language.split(/;\s*/).filter(Boolean);
    const cats = new Set();
    for (const sh of shelves.filter((s) => s.startsWith('Category:'))) {
      const hit = SHELF.find(([re]) => re.test(sh));
      if (hit) cats.add(hit[1]);
    }
    for (const l of locc) {
      const hit = LOCC.find(([re]) => re.test(l));
      if (hit) cats.add(hit[1]);
    }
    if (r.Type === 'Dataset') cats.add('research-academic');
    if (!cats.size) cats.add('literature-fiction');
    const title = r.Title.replace(/\s*\n\s*/g, ': ').replace(/\s+/g, ' ').trim();
    const isText = r.Type === 'Text';
    const base = `https://www.gutenberg.org/ebooks/${id}`;
    // Formats Project Gutenberg generates for its text e-books. These are
    // PG's documented stable redirect URLs; whether each one resolves is
    // recorded by scripts/check-links.mjs (data/link-status.json).
    const formats = isText
      ? [
          { kind: 'read', format: 'HTML', url: `${base}.html.images`, download: false },
          { kind: 'download', format: 'EPUB', url: `${base}.epub3.images`, download: true },
          { kind: 'download', format: 'Kindle (KF8)', url: `${base}.kf8.images`, download: true },
          { kind: 'download', format: 'Plain text (UTF-8)', url: `${base}.txt.utf-8`, download: true },
        ]
      : [];
    return {
      id: `pg-${id}`,
      source_id: id,
      type: { Text: 'book', Dataset: 'dataset', StillImage: 'image', MovingImage: 'video', Collection: 'collection', Sound: 'audiobook' }[r.Type] || 'book',
      title,
      slug: `${id}-${slugify(title)}`,
      agents,
      languages,
      subjects,
      shelves: shelves.map((s) => s.replace(/^Category:\s*/, '')),
      locc,
      categories: [...cats],
      issued: r.Issued || null, // Project Gutenberg release date, not first publication
      source: { name: 'Project Gutenberg', url: base, institution: 'Project Gutenberg Literary Archive Foundation' },
      rights: {
        status: 'public_domain',
        label: 'Public domain in the USA',
        note: 'Project Gutenberg releases works that are public domain in the United States. Check the copyright law of your country before downloading or redistributing.',
        license_url: 'https://www.gutenberg.org/policy/license.html',
        attribution: 'Project Gutenberg',
        verified_from: 'Project Gutenberg catalogue (pg_catalog.csv)',
      },
      formats,
    };
  });
}
