// Builds data/librivox_audiobooks.json from the Internet Archive's LibriVox collection.
// LibriVox recordings are dedicated to the public domain by their volunteer readers and
// are hosted free by the Internet Archive. We store only metadata and chapter lists;
// audio streams straight from archive.org.
// Run by hand when the list should be refreshed:  node scripts/fetch-audiobooks.mjs
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'data', 'librivox_audiobooks.json');
const WANT = Number(process.env.AUDIOBOOKS || 1100);

// Things a halal family library should not promote.
const BLOCK = /erotic|sexual|sexuality|kama sutra|kamasutra|occult|witchcraft|demonolog|black magic|necronomicon|spiritualism|séance|seance|drinking song|wine|brandy|whisk(e)?y|cocktail|bacchanal|satan|lucifer|vampire lovers|courtesan|harlot|fanny hill|decameron|lysistrata|atheism|atheist|antichrist|age of reason|god delusion|twilight of the idols|thousand nights and a night|perfumed garden|ananga ranga/i;
const NOT_BOOK = /thumbs?\b|cover ?art|covermaker|m4b collection|librivox (cd|m4b)|^librivox\b|weekly poetry|short (story|poetry|nonfiction) collection|collection \d|^\d{4} collection|community podcast|anniversary/i;

const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\(.*?version.*?\)/g, '').replace(/,? by .*$/, '').replace(/\bvol(ume)?\.? ?\d+.*$/, (m) => m) // keep volumes distinct
  .replace(/[^a-z0-9]+/g, ' ').trim();
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const secs = (l) => {
  if (l == null) return 0;
  const s = String(l);
  if (s.includes(':')) return s.split(':').map(Number).reduce((a, b) => a * 60 + b, 0);
  return Math.round(Number(s) || 0);
};

async function getJSON(url, tries = 4) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
    }
  }
}

const q = 'collection:librivoxaudio AND mediatype:audio';
const fl = ['identifier', 'title', 'creator', 'downloads', 'language', 'subject'].map((f) => `fl[]=${f}`).join('&');
const docs = [];
for (let page = 1; page <= 4; page++) {
  const d = await getJSON(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&${fl}&sort[]=downloads+desc&rows=1000&page=${page}&output=json`);
  docs.push(...d.response.docs);
}

// Essential works we always want, even when they are not in the most-downloaded list.
const MUST = [
  'Arabian Nights', 'Gitanjali', 'Self-Help Smiles', 'Thrift Smiles', 'Character Smiles', 'Influence of Sea Power Mahan',
  'Two Years Before the Mast', 'Essays Bacon', 'Letters Seneca', 'Moral Letters Lucilius', 'Enchiridion Epictetus', 'Discourses Epictetus',
  'Crime and Punishment', 'Brothers Karamazov', 'Wealth of Nations', 'Principles of Political Economy', 'Political Economy and Taxation Ricardo',
  'Theory of the Leisure Class', 'Acres of Diamonds', 'Way to Wealth', 'Poor Richard', 'Travels of Marco Polo', 'Alhambra', 'Hajji Baba',
  'Rise of Silas Lapham', 'Merchant of Venice', 'Lord Jim', 'Mirror of the Sea', 'Captains Courageous', 'Kim Kipling', 'Ivanhoe', 'The Talisman Scott',
  'Gulliver', 'Don Quixote', 'Divine Comedy', 'Paradise Lost', 'Little Women', 'Jane Eyre', 'Wuthering Heights', 'Middlemarch', 'Sense and Sensibility',
  'Les Miserables', 'Anna Karenina', 'Pilgrim', 'Bleak House', 'David Copperfield', 'Oliver Twist', 'Christmas Carol',
  'Up From Slavery', 'Narrative of the Life of Frederick Douglass', 'Story of My Life Keller', 'Autobiography Franklin',
  'Common Sense Paine', 'Democracy in America', 'Leviathan', 'Second Treatise of Government', 'Utilitarianism', 'Nicomachean Ethics', 'Apology Plato',
  'Elements of Euclid', 'Opticks Newton', 'Voyage of the Beagle', 'Story of Mankind', 'Outline of History', 'Decline and Fall of the Roman Empire',
  'Lives Plutarch', 'Histories Herodotus', 'Peloponnesian War', 'Book of the Thousand Nights', 'Sindbad', 'Aladdin', 'Hamlet', 'Macbeth', 'Odyssey', 'Iliad',
  // Bengal's own writers, in English translation
  'Home and the World Tagore', 'Crescent Moon Tagore', 'Stories from Tagore', 'Hungry Stones Tagore', 'Mashi Tagore', 'Gardener Tagore',
  'Reminiscences Tagore', 'Glimpses of Bengal', 'Creative Unity Tagore', 'Fruit-Gathering', 'Stray Birds', 'Nationalism Tagore', 'Chitra Tagore', 'Post Office Tagore',
  'Sultana Dream', 'Toru Dutt', 'Sarojini Naidu', 'Bengal', 'Panchatantra', 'Hitopadesa',
  // Muslim world classics
  'Gulistan Saadi', 'Bustan Saadi', 'Masnavi Rumi', 'Prophet Gibran', 'Ibn Battuta', 'Hayy ibn Yaqzan', 'Saladin', 'Akbar', 'Moors in Spain',
  // Famous world books
  'Great Expectations', 'Tale of Two Cities', 'Hard Times', 'Pickwick', 'Count of Monte Cristo', 'Three Musketeers', 'Around the World in Eighty Days',
  'Twenty Thousand Leagues', 'Journey to the Center of the Earth', 'Mysterious Island', 'Jungle Book', 'Black Beauty', 'Heidi', 'Anne of Green Gables',
  'Secret Garden', 'Little Princess', 'Huckleberry Finn', 'Tom Sawyer', 'Prince and the Pauper', 'Call of the Wild', 'White Fang', 'Emma Austen',
  'Persuasion Austen', 'Mansfield Park', 'Northanger Abbey', 'Great Gatsby', 'Metamorphosis Kafka', 'Trial Kafka', 'Idiot Dostoyevsky', 'War and Peace',
  'Uncle Tom', 'Scarlet Letter', 'Silas Marner', 'Mill on the Floss', 'Tess', 'Far from the Madding Crowd', 'Time Machine', 'War of the Worlds',
  'Invisible Man Wells', 'Kidnapped Stevenson', 'Treasure Island', 'Robinson Crusoe', 'Swiss Family Robinson', 'King Solomon', 'Hound of the Baskervilles',
  'Sign of the Four', 'Study in Scarlet', 'Lost World Doyle', 'Peter Pan', 'Wind in the Willows', 'Wizard of Oz', 'Pinocchio', 'Alice Wonderland',
  'Through the Looking-Glass', 'Aesop', 'Grimm', 'Andersen', 'Last of the Mohicans', 'Moby Dick', 'Walden', 'Self-Reliance Emerson', 'As a Man Thinketh',
  'Art of War', 'Prince Machiavelli', 'Republic Plato', 'Meditations Marcus', 'Analects', 'Tao Teh King', 'Origin of Species', 'Relativity Einstein',
  'Autobiography Mahatma Gandhi', 'Hind Swaraj', 'Story of My Experiments', 'Discovery of India', 'Lincoln', 'Napoleon', 'Washington',
];
const mustDocs = [];
for (const m of MUST) {
  const words = m.split(' ').map((w) => `(title:(${w}) OR creator:(${w}))`).join(' AND ');
  try {
    const d = await getJSON(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(`collection:librivoxaudio AND mediatype:audio AND ${words}`)}&${fl}&sort[]=downloads+desc&rows=3&output=json`);
    mustDocs.push(...d.response.docs);
  } catch (e) { console.warn('must', m, e.message); }
}

const seen = new Set();
const picked = [];
for (const d of [...mustDocs, ...docs]) {
  const title = strip(arr(d.title)[0]);
  const creator = strip(arr(d.creator)[0]);
  const lang = arr(d.language)[0] || '';
  if (!title || NOT_BOOK.test(title) || NOT_BOOK.test(creator) || /cover|volunteers/i.test(creator)) continue;
  if (lang && !/^(eng|english)$/i.test(lang)) continue;
  if (/^various$/i.test(creator)) continue;
  if (BLOCK.test(title) || BLOCK.test(arr(d.subject).join(' '))) continue;
  const key = norm(title.replace(/,? by .*$/i, '').replace(/\([^)]*\)/g, '')) + '|' + norm(creator.split(/[;(,]| tr\.| transl/i)[0]).split(' ').pop();
  if (seen.has(key)) continue;
  seen.add(key);
  picked.push({ id: d.identifier, title, creator, downloads: d.downloads || 0 });
  if (picked.length >= WANT + 80) break;
}

const out = [];
let i = 0;
async function worker() {
  while (i < picked.length) {
    const p = picked[i++];
    try {
      const m = await getJSON(`https://archive.org/metadata/${encodeURIComponent(p.id)}`);
      const md = m.metadata || {};
      const desc = strip(md.description);
      if (BLOCK.test(desc.slice(0, 1500))) continue;
      const files = (m.files || []).filter((f) => /_64kb\.mp3$/i.test(f.name) && !/sample/i.test(f.name));
      if (!files.length) continue;
      files.sort((a, b) => (Number(a.track) || 0) - (Number(b.track) || 0) || a.name.localeCompare(b.name, 'en', { numeric: true }));
      const chapters = files.map((f) => ({ f: f.name, t: strip(f.title) || f.name.replace(/_64kb\.mp3$/i, '').replace(/_/g, ' '), s: secs(f.length) }));
      const readBy = (desc.match(/Read by ([^.]{2,80})\./i) || [])[1] || (chapters.length > 1 && /various/i.test(desc) ? 'LibriVox volunteers' : '');
      out.push({
        id: p.id,
        title: p.title.replace(/,? by [^,]+$/i, '').trim(),
        creator: p.creator,
        downloads: p.downloads,
        reader: readBy.replace(/\s+/g, ' ').trim(),
        runtime: md.runtime || '',
        subjects: arr(md.subject).flatMap((s) => String(s).split(/[;,]/)).map((s) => s.trim()).filter((s) => s && !/librivox|audiobook|audio book/i.test(s)).slice(0, 8),
        about: desc.replace(/^Librivox recording of .*?\.\s*(Read by [^.]*\.)?\s*/i, '').replace(/\(Summary.*?\)/i, '').replace(/For further information.*$/i, '').slice(0, 600).trim(),
        librivox: (String(md.description || '').match(/https?:\/\/librivox\.org\/[^"'<\s]+/) || [])[0] || '',
        chapters,
      });
    } catch (e) {
      console.warn('skip', p.id, e.message);
    }
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
out.sort((a, b) => b.downloads - a.downloads);
const final = out.slice(0, WANT + 80);
// Keep the recordings added by hand (scripts/add-audiobooks.mjs).
try {
  const prev = JSON.parse((await import('node:fs')).readFileSync(OUT, 'utf8')).items.filter((x) => x.pinned && !final.some((y) => y.id === x.id));
  final.push(...prev);
} catch {}
writeFileSync(OUT, JSON.stringify({ fetched_at: new Date().toISOString(), source: 'https://archive.org/details/librivoxaudio', items: final }));
console.log(`wrote ${final.length} audiobooks, ${final.reduce((a, b) => a + b.chapters.length, 0)} chapters`);
