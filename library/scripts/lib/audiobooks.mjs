// Free audiobooks: LibriVox public-domain recordings, streamed from the Internet Archive.
// Data: data/librivox_audiobooks.json (refresh with: node scripts/fetch-audiobooks.mjs).
// We store only metadata and chapter lists. The audio itself is played straight from archive.org.
import { readFileSync } from 'node:fs';
import { slugify } from './catalog.mjs';

// Shelves, checked in this order: each audiobook sits on the first shelf it fits.
export const AB_SHELVES = [
  { key: 'bangla', en: 'Bangla & Bengal', bn: 'বাংলা অডিওবুক ও বাংলার লেখক', ar: 'البنغالية',
    rx: /tagore|sarojini|toru dutt|bengal|rokeya/ },
  { key: 'islam', en: 'Islam & the Muslim World', bn: 'ইসলাম ও মুসলিম বিশ্ব', ar: 'الإسلام والعالم الإسلامي',
    rx: /koran|quran|ibn bat|alhambra|hajji baba|saladin|gulistan|saadi|sa'di|\brumi\b|moors|ghazal|spirit of islam|hayy ibn|mawardi|adab al|ajurrum/ },
  { key: 'business', en: 'Business, Money & Success', bn: 'ব্যবসা, অর্থ ও সাফল্য', ar: 'التجارة والمال والنجاح',
    rx: /econom|wealth|money|business|success|self-?help|advice|thrift|getting rich|public speaking|salesman|acres of diamonds|way to wealth|poor richard|efficiency|personal development|leisure class|as a man thinketh|science of being|game of life|analyze people|majesty of calmness|twenty-four hours|\bmemory\b|influence of sea power/ },
  { key: 'science', en: 'Science & Discovery', bn: 'বিজ্ঞান ও আবিষ্কার', ar: 'العلوم والاكتشاف',
    rx: /\bscience\b|darwin|relativity|astronom|physic|evolution|origin of species|euclid|opticks|chemistry|botany|geology|mathemat|beagle/ },
  { key: 'philosophy', en: 'Philosophy & Wisdom', bn: 'দর্শন ও প্রজ্ঞা', ar: 'الفلسفة والحكمة',
    rx: /philosoph|stoic|ethic|meditations|plato|aristotle|seneca|epictetus|confucius|\btao\b|wisdom|psycholog|politic|machiavelli|art of war|leviathan|on liberty|utilitarian|federalist|common sense|democracy in america|treatise|essays? of|sadhana/ },
  { key: 'sea', en: 'The Sea, Ships & Travel', bn: 'সমুদ্র, জাহাজ ও ভ্রমণ', ar: 'البحر والسفن والرحلات',
    rx: /\bsea\b|\bships?\b|sailor|sailing|voyage|travel|before the mast|\bnavy\b|naval|pirate|whale|mariner|explor|captains courageous|typhoon|mirror of the sea|robinson|marco polo|alhambra|journey/ },
  { key: 'children', en: 'Children & Fairy Tales', bn: 'শিশু ও রূপকথা', ar: 'الأطفال والحكايات',
    rx: /children|fairy|fables?\b|young adult|juvenile|nursery|arabian nights|aesop|grimm|andersen|pinocchio|peter pan|wizard of oz|jungle book|wonderland|secret garden|little princess|black beauty|heidi/ },
  { key: 'mystery', en: 'Mystery & Adventure', bn: 'রহস্য ও অভিযান', ar: 'الغموض والمغامرة',
    rx: /mystery|detective|sherlock|holmes|crime|adventure|murder|thriller|treasure|musketeers|monte cristo/ },
  { key: 'history', en: 'History & Great Lives', bn: 'ইতিহাস ও জীবনী', ar: 'التاريخ والسير',
    rx: /histor|biograph|autobiograph|memoir|civil war|ancient|\blives\b|up from slavery|narrative of the life|story of my life|story of mankind|decline and fall|herodotus|peloponnesian|plutarch/ },
  { key: 'poetry', en: 'Poetry & Drama', bn: 'কবিতা ও নাটক', ar: 'الشعر والمسرح',
    rx: /poetry|poems?\b|verse|drama|\bplays?\b|shakespeare|tragedy|hamlet|macbeth|gitanjali|iliad|odyssey|divine comedy|paradise lost/ },
  { key: 'novels', en: 'Great Novels', bn: 'বিশ্বসেরা উপন্যাস', ar: 'روايات عظيمة', rx: /./ },
];

// Devotional recordings of other faiths are left out of this curated collection, as are
// works against religion; the general catalogue still lists such books for study.
const LEAVE_OUT = /\bbible\b|\bsex\b|vampire|horror|book of jasher|\bkjv\b|\basv\b|summa theologica|virginity|(?<!hans )christian|sermon|theolog|catholic|\bchurch\b|gospel|\bsaints?\b|\bprayers?\b|hymn|psalm|devotion|missionar|atheis|occult|witch|demon|ghost stor|lovecraft|cthulhu|augustine|kempis|brother lawrence|loyola|athanasius|mangasarian|nietzsche|mormon|coy mistress|king james|world english bible|american standard version|9\/11|gentlemen prefer blondes|beyond good and evil/;

// Copyright: LibriVox recordings are public domain in the USA, but in Bangladesh and India a book
// stays protected until 60 years after its author's death. We keep only authors who died in 1965
// or earlier (dates from the Project Gutenberg catalogue), plus ancient and classic authors.
// These modern authors are missing from that catalogue, so they are named here.
const MODERN = /forster|silverberg|rickenbacker|melvin powers|wirt|victor appleton|knerr|meek|mcgibney|laura lee hope/;
const CUTOFF = 1965;

// Past the most-listened TOP recordings we keep only famous writers and famous books.
const TOP = 650;
const FAMOUS = /dickens|austen|twain|doyle|verne|h\. ?g\. wells|tolstoy|dostoevsk|dostoyevsk|hugo|dumas|kipling|stevenson|jack london|hardy|bront|george eliot|shakespeare|tagore|wilde|alcott|burnett|montgomery|carroll|baum|barrie|grahame|defoe|swift|walter scott|fenimore cooper|melville|hawthorne|chekhov|turgenev|gogol|balzac|flaubert|cervantes|homer|vergil|virgil|plato|aristotle|marcus aurelius|seneca|confucius|sun tzu|machiavelli|rousseau|locke|stuart mill|adam smith|darwin|franklin|lincoln|thoreau|emerson|whitman|dickinson|robert frost|fitzgerald|wharton|cather|gaskell|wodehouse|jerome k|kafka|ibsen|bernard shaw|chesterton|james allen|wattles|gibran|saadi|rumi|rice burroughs|john muir|shackleton|gandhi|fabre|aesop|grimm|andersen|beatrix potter|kingsley|lofting|jean webster|collodi|sewell|spyri|wyss|rider haggard|orczy|o\. henry|tennyson|longfellow|wordsworth|keats|shelley|byron|milton|chaucer|goethe|tocqueville|hobbes|clausewitz|plutarch|herodotus|thucydides|suetonius|josephus|ibn|irving|bulfinch|kingston|ballantyne|marryat|sarojini|toru dutt|rokeya|pickthall|arabian nights|thousand nights|sindbad|aladdin|gulliver|crusoe|marco polo|hajji|alhambra|ibn battuta|panchatantra|hitopadesa/;

const fmt = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
export const clock = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

// Subject tags from LibriVox, used only when the title and author give no shelf.
const TAGS = {
  business: ['economics', 'self-help', 'self help', 'advice', 'business', 'money'],
  science: ['science', 'natural history', 'astronomy', 'physics', 'biology'],
  philosophy: ['philosophy', 'stoicism', 'psychology', 'politics', 'ethics'],
  sea: ['travel', 'sea stories', 'nautical', 'exploration'],
  history: ['history', 'biography', 'autobiography', 'memoirs', 'ancient history', 'civil war', 'letters', 'war stories'],
  children: ['children', 'fairy tales', 'fables', 'young adult', 'juvenile', 'animals'],
  mystery: ['mystery', 'detective', 'crime', 'adventure', 'sherlock holmes', 'murder'],
  poetry: ['poetry', 'poem', 'play', 'drama', 'tragedy', 'poems'],
};

const nameKey = (name) => {
  const w = String(name).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\./g, ' ').replace(/[^a-z\s-]/g, ' ')
    .split(/\s+/).filter((t) => t && !['sir', 'baroness', 'jr', 'dr', 'mrs', 'mr', 'rev', 'lord', 'captain'].includes(t));
  return w.length ? `${w[0][0]} ${w[w.length - 1]}` : '';
};
// Latest death year for each "initial surname" seen in a list of agents ({ name, dates }).
export function deathYears(agents) {
  const m = new Map();
  for (const a of agents) {
    const d = String(a.dates || '').match(/-\s*(\d{3,4})\??\s*$/);
    if (!d) continue;
    const k = nameKey(a.name), y = Number(d[1]);
    if (k && (!m.has(k) || m.get(k) < y)) m.set(k, y);
  }
  return m;
}

export function loadAudiobooks(file, deaths = new Map(), extraFile = null) {
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  // Hand-checked Bangla recordings come first, so they lead every list.
  const extra = extraFile ? JSON.parse(readFileSync(extraFile, 'utf8')).items : [];
  raw.items = [...extra.map((x) => ({ ...x, extra: true })), ...raw.items];
  const slugs = new Set();
  const items = [];
  for (const [rank, x] of raw.items.entries()) {
    if (!x.extra && !x.pinned && rank - extra.length >= TOP && !FAMOUS.test(`${x.creator} ${x.title}`.toLowerCase())) continue;
    // Hand-picked recordings are checked by title and author only (Quo Vadis has "Christianity" as a subject).
    const text = `${x.title} ${x.creator} ${x.pinned ? '' : x.subjects.join(' ')}`.toLowerCase();
    if (LEAVE_OUT.test(text)) continue;
    const author = x.creator.split(/;| tr\.| transl| translated|, ed\./i)[0].replace(/\s*\(.*$/, '').replace(/,\s*$/, '').trim() || 'Anonymous';
    const died = x.died || deaths.get(nameKey(author));
    if ((died && died > CUTOFF) || MODERN.test(author.toLowerCase())) continue;
    const head = `${x.title} ${author}`.toLowerCase().replace(/science[ -]fiction|sci-fi/g, '');
    const tags = x.subjects.map((t) => t.toLowerCase());
    const shelf = x.lang === 'bn' ? 'bangla' : (AB_SHELVES.find((s) => s.key !== 'novels' && s.rx.test(head))
      || AB_SHELVES.find((s) => (TAGS[s.key] || []).some((t) => tags.includes(t)))
      || AB_SHELVES[AB_SHELVES.length - 1]).key;
    let slug = x.slug || slugify(`${x.title} ${author.split(' ').pop()}`).slice(0, 80).replace(/-+$/, '');
    for (let n = 2; slugs.has(slug); n++) slug = `${slug.replace(/-\d+$/, '')}-${n}`;
    slugs.add(slug);
    const secs = x.chapters.reduce((a, c) => a + (c.s || 0), 0);
    let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) % 360;
    items.push({ ...x, slug, shelf, author, died: died || null, secs, length: secs ? fmt(secs) : '', hue: h });
  }
  return { fetched_at: raw.fetched_at, items };
}
