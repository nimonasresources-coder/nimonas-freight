// 50 World Classics: curated list. Every original author died before 1955, and every English
// edition listed is by a translator who also died long ago (checked against Project Gutenberg's
// catalogue, pg_catalog.csv, December 2026). `pg` is the Project Gutenberg e-book number.
export const WORLD_CLASSICS_REGIONS = [
  { key: 'persian', en: 'Persian (Iranian) classics', bn: 'ফারসি (ইরানি) ক্লাসিক', blurb: 'Ferdowsi, Khayyam, Rumi, Saadi, Hafez, Nizami, Jami: the great poets of the Persian language, in translations made a century or more ago.' },
  { key: 'europe', en: 'European classics', bn: 'ইউরোপীয় ক্লাসিক', blurb: 'From Homer to Conan Doyle.' },
  { key: 'russia', en: 'Russian classics', bn: 'রুশ ক্লাসিক', blurb: 'Tolstoy, Dostoevsky, Turgenev, Chekhov and Pushkin, mostly in Constance Garnett\'s and the Maudes\' translations.' },
  { key: 'america', en: 'American classics', bn: 'আমেরিকান ক্লাসিক', blurb: 'Melville, Twain, Hawthorne, Whitman, Thoreau and more.' },
  { key: 'asia', en: 'Asian & Middle Eastern classics', bn: 'এশীয় ও মধ্যপ্রাচ্যের ক্লাসিক', blurb: 'India, China, Japan and the Arab world.' },
];

const w = (region, title, bn, author, nat, died, genre, pg, edition, extra = {}) => ({ region, title, bn, author, nat, died, genre, pg, edition, ...extra });

export const WORLD_CLASSICS = [
  // Persian
  w('persian', 'Shahnameh (The Book of Kings)', 'শাহনামা', 'Ferdowsi', 'Persian', '1020', 'Epic poetry', 10315, 'tr. James Atkinson (d. 1852), in "The Persian Literature", vol. 1'),
  w('persian', 'The Rubaiyat of Omar Khayyam', 'রুবাইয়াত-ই-ওমর খৈয়াম', 'Omar Khayyam', 'Persian', '1131', 'Poetry (quatrains)', 246, 'tr. Edward FitzGerald (d. 1883)'),
  w('persian', 'The Masnavi (Mesnevi)', 'মসনবি', 'Jalal al-Din Rumi', 'Persian', '1273', 'Sufi poetry', 61724, 'tr. Sir James Redhouse (d. 1892), Book I'),
  w('persian', 'Divan-e Shams (The Festival of Spring)', 'দিওয়ান-ই-শামস', 'Jalal al-Din Rumi', 'Persian', '1273', 'Sufi poetry (ghazals)', 57068, 'tr. William Hastie (d. 1903)'),
  w('persian', 'The Gulistan (The Rose Garden)', 'গুলিস্তাঁ', 'Saadi Shirazi', 'Persian', '1291', 'Prose & verse, moral tales', 13060, 'tr. James Ross (d. 1831), in "The Persian Literature", vol. 2'),
  w('persian', 'The Bustan (The Orchard)', 'বুস্তাঁ', 'Saadi Shirazi', 'Persian', '1291', 'Didactic poetry', 60471, 'tr. A. Hart Edwards (1911)', { caution: 'The translator\'s death year is not recorded. Public domain in the USA (published 1911); check before relying on it elsewhere.' }),
  w('persian', 'The Divan of Hafez (Poems from the Divan)', 'দিওয়ান-ই-হাফিজ', 'Hafez of Shiraz', 'Persian', '1390', 'Lyric poetry (ghazals)', 74883, 'tr. Gertrude Bell (d. 1926)'),
  w('persian', 'Layla and Majnun', 'লায়লা-মজনু', 'Nizami Ganjavi', 'Persian', '1209', 'Romantic epic', null, 'tr. James Atkinson (1836; d. 1852)', { alt: { name: 'Internet Archive', url: 'https://archive.org/search?query=Laili+and+Majnun+Atkinson' }, caution: 'Not on Project Gutenberg. Old scans are on the Internet Archive; check each item\'s rights note.' }),
  w('persian', 'Salaman and Absal', 'সালামান ও আবসাল', 'Abd al-Rahman Jami', 'Persian', '1492', 'Allegorical poem', 22535, 'tr. Edward FitzGerald (d. 1883), with the Rubaiyat'),
  w('persian', 'Kashf al-Mahjub (The Revelation of the Veiled)', 'কাশফুল মাহজুব', 'Ali Hujwiri (Data Ganj Bakhsh)', 'Persian (Ghazni & Lahore)', '1072', 'Sufi treatise', 64786, 'tr. Reynold A. Nicholson (d. 1945)'),
  w('persian', 'Asrar-i-Khudi (The Secrets of the Self)', 'আসরার-ই-খুদি', 'Muhammad Iqbal (wrote in Persian)', 'South Asian', '1938', 'Philosophical poem', 57317, 'tr. Reynold A. Nicholson (d. 1945)'),
  // Europe
  w('europe', 'The Iliad', 'ইলিয়াড', 'Homer', 'Ancient Greek', 'c. 8th century BCE', 'Epic poetry', 2199, 'tr. Samuel Butler (d. 1902)'),
  w('europe', 'The Odyssey', 'ওডিসি', 'Homer', 'Ancient Greek', 'c. 8th century BCE', 'Epic poetry', 1727, 'tr. Samuel Butler (d. 1902)'),
  w('europe', 'The Divine Comedy', 'ডিভাইন কমেডি (দিব্য মিলনান্ত)', 'Dante Alighieri', 'Italian', '1321', 'Epic poetry', 8800, 'tr. Henry Francis Cary (d. 1844), illustrated by Doré'),
  w('europe', 'Don Quixote', 'ডন কিহোতে', 'Miguel de Cervantes', 'Spanish', '1616', 'Novel', 996, 'tr. John Ormsby (d. 1895)'),
  w('europe', 'Hamlet', 'হ্যামলেট', 'William Shakespeare', 'English', '1616', 'Tragedy (drama)', 1524, 'original English'),
  w('europe', 'Faust, Part One', 'ফাউস্ট', 'Johann Wolfgang von Goethe', 'German', '1832', 'Verse drama', 14591, 'tr. Bayard Taylor (d. 1878)'),
  w('europe', 'Les Misérables', 'লা মিজারেবল', 'Victor Hugo', 'French', '1885', 'Novel', 135, 'tr. Isabel F. Hapgood (d. 1928)'),
  w('europe', 'The Count of Monte Cristo', 'কাউন্ট অব মন্টে ক্রিস্টো', 'Alexandre Dumas', 'French', '1870', 'Adventure novel', 1184, 'anonymous 1846 English translation'),
  w('europe', 'Madame Bovary', 'মাদাম বোভারি', 'Gustave Flaubert', 'French', '1880', 'Novel', 2413, 'tr. Eleanor Marx-Aveling (d. 1898)'),
  w('europe', 'Pride and Prejudice', 'প্রাইড অ্যান্ড প্রেজুডিস (অহংকার ও সংস্কার)', 'Jane Austen', 'English', '1817', 'Novel', 1342, 'original English'),
  w('europe', 'Frankenstein', 'ফ্রাঙ্কেনস্টাইন', 'Mary Shelley', 'English', '1851', 'Gothic / science fiction', 84, 'original English'),
  w('europe', 'A Tale of Two Cities', 'দুই নগরীর উপাখ্যান', 'Charles Dickens', 'English', '1870', 'Historical novel', 98, 'original English'),
  w('europe', 'Jane Eyre', 'জেন আয়ার', 'Charlotte Brontë', 'English', '1855', 'Novel', 1260, 'original English'),
  w('europe', 'Wuthering Heights', 'উদারিং হাইটস', 'Emily Brontë', 'English', '1848', 'Novel', 768, 'original English'),
  w('europe', 'The Adventures of Sherlock Holmes', 'শার্লক হোমসের অভিযান', 'Arthur Conan Doyle', 'British (Scottish)', '1930', 'Detective stories', 1661, 'original English'),
  // Russia
  w('russia', 'War and Peace', 'যুদ্ধ ও শান্তি', 'Leo Tolstoy', 'Russian', '1910', 'Historical novel', 2600, 'tr. Louise & Aylmer Maude (d. 1939, 1938)'),
  w('russia', 'Anna Karenina', 'আনা কারেনিনা', 'Leo Tolstoy', 'Russian', '1910', 'Novel', 1399, 'tr. Constance Garnett (d. 1946)'),
  w('russia', 'Crime and Punishment', 'অপরাধ ও শাস্তি', 'Fyodor Dostoevsky', 'Russian', '1881', 'Psychological novel', 2554, 'tr. Constance Garnett (d. 1946)'),
  w('russia', 'The Brothers Karamazov', 'কারামাজভ ভাইয়েরা', 'Fyodor Dostoevsky', 'Russian', '1881', 'Philosophical novel', 28054, 'tr. Constance Garnett (d. 1946)'),
  w('russia', 'Fathers and Sons', 'পিতা ও পুত্র', 'Ivan Turgenev', 'Russian', '1883', 'Novel', 47935, 'tr. C. J. Hogarth (d. 1942)'),
  w('russia', 'The Lady with the Dog and Other Stories', 'কুকুর-সঙ্গী মহিলা ও অন্যান্য গল্প', 'Anton Chekhov', 'Russian', '1904', 'Short stories', 13415, 'tr. Constance Garnett (d. 1946)'),
  w('russia', 'The Queen of Spades and Other Stories', 'ইস্কাপনের বিবি ও অন্যান্য গল্প', 'Alexander Pushkin', 'Russian', '1837', 'Short stories', 55024, 'tr. Mrs. Sutherland Edwards (d. 1937)'),
  // America
  w('america', 'Moby-Dick', 'মবি ডিক', 'Herman Melville', 'American', '1891', 'Novel (sea adventure)', 2701, 'original English'),
  w('america', 'Adventures of Huckleberry Finn', 'হাকলবেরি ফিনের অ্যাডভেঞ্চার', 'Mark Twain', 'American', '1910', 'Novel', 76, 'original English'),
  w('america', 'The Scarlet Letter', 'লাল অক্ষর (দ্য স্কারলেট লেটার)', 'Nathaniel Hawthorne', 'American', '1864', 'Novel', 33, 'original English'),
  w('america', 'Leaves of Grass', 'ঘাসের পাতা', 'Walt Whitman', 'American', '1892', 'Poetry', 1322, 'original English'),
  w('america', 'Little Women', 'লিটল উইমেন', 'Louisa May Alcott', 'American', '1888', 'Novel', 514, 'original English'),
  w('america', 'Walden', 'ওয়ালডেন', 'Henry David Thoreau', 'American', '1862', 'Essays (nature, philosophy)', 205, 'original English'),
  w('america', 'The Call of the Wild', 'বন্যের ডাক', 'Jack London', 'American', '1916', 'Adventure novel', 215, 'original English'),
  w('america', 'The Works of Edgar Allan Poe, Volume 1', 'এডগার অ্যালান পো-র গল্প', 'Edgar Allan Poe', 'American', '1849', 'Tales of mystery & horror', 2147, 'original English'),
  // Asia & Middle East
  w('asia', 'Gitanjali (Song Offerings)', 'গীতাঞ্জলি', 'Rabindranath Tagore', 'Bengali (Indian)', '1941', 'Poetry', 7164, 'Tagore\'s own English version (1912)', { bnNote: 'The original Bangla গীতাঞ্জলি is a different, longer book; it is on Bangla Wikisource.' }),
  w('asia', 'Tao Te Ching', 'তাও তে চিং', 'Laozi', 'Chinese', 'c. 5th century BCE', 'Philosophy', 216, 'tr. James Legge (d. 1897)'),
  w('asia', 'The Analects of Confucius', 'কনফুসিয়াসের বাণী (অ্যানালেক্টস)', 'Confucius', 'Chinese', '479 BCE', 'Philosophy', 3330, 'tr. James Legge (d. 1897)'),
  w('asia', 'The Ramayana', 'রামায়ণ', 'Valmiki', 'Ancient Indian', 'ancient', 'Epic poetry', 24869, 'tr. Ralph T. H. Griffith (d. 1906)'),
  w('asia', 'The Bhagavad Gita (The Song Celestial)', 'শ্রীমদ্ভগবদ্গীতা', 'Vyasa (from the Mahabharata)', 'Ancient Indian', 'ancient', 'Religious philosophy (verse)', 2388, 'tr. Sir Edwin Arnold (d. 1904)'),
  w('asia', 'Shakuntala (Sakoontala, or The Lost Ring)', 'অভিজ্ঞানশকুন্তলম্‌', 'Kalidasa', 'Classical Indian (Sanskrit)', 'c. 5th century', 'Drama', 12169, 'tr. Sir Monier Monier-Williams (d. 1899)'),
  w('asia', 'The Tale of Genji (selections)', 'গেঞ্জির উপাখ্যান', 'Murasaki Shikibu', 'Japanese', 'c. 1014', 'Novel', 19264, 'tr. Suematsu Kenchō (d. 1920), in "Japanese Literature" (1900)'),
  w('asia', 'The Arabian Nights Entertainments', 'আরব্য রজনী', 'Anonymous (collected tales)', 'Arabic / Middle Eastern', 'anonymous', 'Folk tales', 128, 'selected and edited by Andrew Lang (d. 1912)'),
  w('asia', 'The Prophet', 'দ্য প্রফেট (নবী)', 'Kahlil Gibran', 'Lebanese-American', '1931', 'Prose poetry', 58585, 'original English (1923)'),
];

// Old Bangla translations and retellings on Bangla Wikisource, already in the library (slug = /book/bn/<slug>/).
// Keyed by Gutenberg number, or by title when the classic has none.
// Public domain in Bangladesh and India when the translator died 60+ years ago (1965 or earlier).
// `died` is the translator's death year where known; `caution` marks dates we could not confirm.
const e = (slug, title, by, year, died, kind = 'translation', caution = null) => ({ slug, title, by, year, died, kind, caution });
// Scans at Internet Archive (from the Digital Library of India and the West Bengal Public Library Network).
// Only editions printed before 1900, or whose translator died in 1965 or earlier, are listed.
const ia = (id, title, by, year, died, kind = 'translation', caution = null) => ({ ia: id, title, by, year, died, kind, caution });
export const BANGLA_EDITIONS = {
  2199: [e('ilij-d-h9caee93f', 'ইলিয়ড (প্রথম অধ্যায়)', 'আনন্দচন্দ্র মুখোপাধ্যায়', '19th century', null, 'translation', 'Early edition (Wikisource records 1813); translator\'s dates not confirmed.'),
         e('ilij-ader-galpa-q132860650', 'ইলিয়াডের গল্প', 'নবকৃষ্ণ ঘোষ', '1914', '1918', 'retelling')],
  1727: [e('adisir-galpa-q132860772', 'অডিসির গল্প', 'নবকৃষ্ণ ঘোষ', '1914', '1918', 'retelling')],
  1524: [e('seksapij-r-pratham-bhag-q134982373', 'সেক্সপিয়র (প্রথম ভাগ)', 'হারাণচন্দ্র রক্ষিত', '1898', '1927', 'Shakespeare\'s plays retold in prose'),
         e('seksapij-r-tritij-bhag-q134982053', 'সেক্সপিয়র (তৃতীয় ভাগ)', 'হারাণচন্দ্র রক্ষিত', '1902', '1927', 'Shakespeare\'s plays retold in prose'),
         e('myakabeth-q116995287', 'ম্যাকবেথ', 'গিরিশচন্দ্র ঘোষ', '1899', '1912', 'translation of Macbeth'),
         e('romio-julij-et-q134450774', 'রোমিও-জুলিয়েত', 'হেমচন্দ্র বন্দ্যোপাধ্যায়', '1953 edition', '1903', 'translation of Romeo and Juliet'),
         ia('in.ernet.dli.2015.352511', 'হ্যামলেট', 'প্রমথনাথ বসু', '1874', null, 'translation of Hamlet', 'Printed 1874; translator\'s dates not confirmed.'),
         ia('dli.bengal.10689.6062', 'হ্যামলেট', 'চণ্ডীপ্রসাদ ঘোষ', '1894', null, 'translation of Hamlet', 'Printed 1894; translator\'s dates not confirmed.'),
         ia('in.ernet.dli.2015.339682', 'ম্যাকবেথ', 'নগেন্দ্রনাথ বসু', '1885', null, 'translation of Macbeth', 'Printed 1885; translator\'s dates not confirmed.'),
         ia('in.ernet.dli.2015.289720', 'ভ্রান্তিবিলাস', 'ঈশ্বরচন্দ্র বিদ্যাসাগর', '1886 edition', '1891', 'retelling of The Comedy of Errors'),
         ia('dli.bengal.10689.6528', 'রোমিও-জুলিয়েত', 'হেমচন্দ্র বন্দ্যোপাধ্যায়', '1894', '1903', 'translation of Romeo and Juliet')],
  128: [ia('dli.ministry.00324', 'আরব্য উপন্যাস (প্রথম খণ্ড)', 'নীলমণি বসাক', '1849', '1864', 'translation from the English Arabian Nights'),
        ia('in.ernet.dli.2015.290852', 'আরব্য উপন্যাস (দ্বিতীয় খণ্ড)', 'নীলমণি বসাক', '1850', '1864', 'translation from the English Arabian Nights'),
        ia('dli.ministry.00323', 'আরব্য উপন্যাস', 'নীলমণি বসাক', '1857 edition', '1864', 'translation from the English Arabian Nights')],
  61724: [ia('in.ernet.dli.2015.291512', 'মসনবী', 'মুন্সী মহম্মদী', '1863', null, 'Bangla verse version', 'Printed 1863; translator\'s dates not confirmed.')],
  246: [e('robaij-at-i-omar-khoij-am-q114315504', 'রোবাইয়াৎ-ই-ওমর খৈয়াম', 'কান্তিচন্দ্র ঘোষ', '1929', '1949', 'translation (full typed text)')],
  74883: [e('haphej-h60c7431d', 'হাফেজ', 'কেশবচন্দ্র সেন', '1909', null, 'translation', 'Translator\'s dates not confirmed.')],
  13060: [e('gulistar-bangganubad-q130479009', 'গুলিস্তাঁর বঙ্গানুবাদ', 'শেখ হবিবর রহমান', '1933', '1962'),
          e('banggala-golesta-q117750214', 'বাঙ্গালা গোলেস্তা', 'জ্ঞানেন্দ্রচন্দ্র মিত্র', '1895', null, 'translation', 'Translator\'s dates not confirmed.')],
  60471: [e('bustar-bangganubad-q137430146', 'বুঁস্তার বঙ্গানুবাদ', 'শেখ হবিবর রহমান', '1947', '1962')],
  10315: [e('sorab-rustam-q110548685', 'সোরাব-রুস্তম', 'দ্বিজেন্দ্রলাল রায়', '1917', '1913', 'play on the Shahnameh\'s Sohrab and Rustam story')],
  12169: [e('shakuntala-ishbarachandra-bidyasagar-1875-q106781876', 'শকুন্তলা', 'ঈশ্বরচন্দ্র বিদ্যাসাগর', '1875', '1891', 'retelling (full typed text)'),
          e('abhijnan-shakuntala-natak-q106827508', 'অভিজ্ঞান শকুন্তলা নাটক', 'নন্দকুমার রায়', '1855', null, 'translation'),
          e('mahakabi-kalidaser-granthabali-q125334107', 'মহাকবি কালিদাসের গ্রন্থাবলী', 'উপেন্দ্রনাথ মুখোপাধ্যায়', '1907', '1919', 'collected works in translation')],
  24869: [e('ramaj-n-balakanda-q117751158', 'রামায়ণ (বালকাণ্ড)', 'হেমচন্দ্র ভট্টাচার্য', '1871', null, 'translation from Valmiki'),
          e('ramaj-n-ajodhyakanda-q117751081', 'রামায়ণ (অযোধ্যাকাণ্ড)', 'হেমচন্দ্র ভট্টাচার্য', '1872', null, 'translation from Valmiki'),
          e('ramaj-n-langkakanda-q117751329', 'রামায়ণ (লঙ্কাকাণ্ড)', 'গঙ্গাগোবিন্দ ভট্টাচার্য', '1875', null, 'translation from Valmiki'),
          e('sachitra-krittibasi-ramaj-n-q120282930', 'সচিত্র কৃত্তিবাসী রামায়ণ', 'কৃত্তিবাস ওঝা', '1932 edition', '15th century', 'the classic Bangla Ramayana')],
  2388: [e('shrishrimadbhagabadgita-q120081080', 'শ্রীশ্রীমদ্ভগবদ্গীতা', 'কেদারনাথ দত্ত', '1886', '1914'),
         e('shrimadbhabadgita-q120053249', 'শ্রীমদ্ভগবদ্গীতা', 'সত্যেন্দ্রনাথ ঠাকুর', '1904', '1923')],
  'Layla and Majnun': [e('laj-la-majnu-q136386653', 'লয়লা-মজ্‌নু', 'মহেশচন্দ্র মিত্র', '1864', null, 'verse retelling after Nizami', 'Translator\'s dates not confirmed.'),
         e('laj-la-majnu-q111658704', 'লয়লা-মজ্‌নু', 'রাজকৃষ্ণ রায়', '1906', '1894', 'play on the story'),
         ia('in.ernet.dli.2015.355836', 'লায়লী-মজনু', 'শেখ ফজলল করিম', '1926 (6th ed.)', '1936', 'verse retelling')],
  7164: [e('gitanjali-1913-q51614301', 'গীতাঞ্জলি (১৯১৩)', 'রবীন্দ্রনাথ ঠাকুর', '1910 (1913 ed.)', '1941', 'the original Bangla book (full typed text)')],
};

// More famous classics that have old Bangla translations or retellings on Bangla Wikisource (all in the library).
// Translator death years are filled in only where we are confident; otherwise the page says "not confirmed".
export const BANGLA_SHELF = [
  { key: 'west', en: 'English & European classics', bn: 'ইংরেজি ও ইউরোপীয় ক্লাসিক', books: [
    { en: 'Tales from Shakespeare', author: 'Charles & Mary Lamb', items: [
      e('romio-ebang-julieter-manohar-upakhyan-q135322642', 'রোমিও এবং জুলিএটের মনোহর উপাখ্যান', 'গুরুদাস হাজরা', '1848', null),
      e('seksapij-r-krit-grantha-hite-uddhrit-apurbbopakhyan-q105702459', 'সেক্‌সপিয়র কৃত গ্রন্থ হইতে উদ্ধৃত অপূর্ব্বোপাখ্যান', 'মুক্তারাম বিদ্যাবাগীশ', '1852', null, 'translation (full typed text)'),
      e('mahakabi-sekshapir-pranit-nataker-marmmanurup-lembas-te-q140481047', 'মহাকবি সেক্ষপীর প্রণীত নাটকের মর্ম্মানুরূপ লেম্বস্‌ টেলের কতিপয় আখ্যায়িকা', 'Eduard Röer', '1853', '1866'),
      e('chheleder-seksapij-r-q105711964', 'ছেলেদের সেক্সপিয়র', 'দক্ষিণাচরণ রায় ও শচীন্দ্রনাথ রায়', '1918', null)] },
    { en: 'Robinson Crusoe', author: 'Daniel Defoe', items: [e('rabinsan-kruso-q138858664', 'রবিন্সন্‌ ক্রুসো', 'translator not named on Wikisource', '1913', null, 'translation (full typed text)')] },
    { en: "The Pilgrim's Progress", author: 'John Bunyan', items: [
      e('jatriker-jatrar-bibaran-q137229239', 'যাত্রিকের যাত্রার বিবরণ', 'translator not named on Wikisource', '1841', null),
      e('jatriker-gati-q137229030', 'যাত্রিকের গতি', 'translator not named on Wikisource', '1854', null),
      ia('dli.ministry.26643', 'যাত্রিকের গতি (দ্বিতীয় খণ্ড)', 'ফেলিক্স কেরি', '1822', '1822')] },
    { en: 'Paradise Lost and other poems', author: 'John Milton', items: [ia('dli.bengal.10689.6041', 'মিল্টনকৃত কাব্য (প্রথম খণ্ড)', 'বিশ্বম্ভর দত্ত', '1854', null, 'translation', 'Printed 1854; translator\'s dates not confirmed.')] },
    { en: 'The Adventures of Telemachus', author: 'François Fénelon', items: [ia('in.ernet.dli.2015.291111', 'টেলিমেকস', 'রাজকৃষ্ণ বন্দ্যোপাধ্যায়', '1859', '1886')] },
    { en: 'Rasselas', author: 'Samuel Johnson', items: [e('raselas-q111762752', 'রাসেলাস', 'তারাশঙ্কর তর্করত্ন', '1857', '1858'), e('raselas-q111762989', 'রাসেলাস', 'তারাশঙ্কর তর্করত্ন', '1868 edition', '1858')] },
    { en: 'Ivanhoe', author: 'Walter Scott', items: [e('aibhanho-q138722147', 'আইভান্‌হো', 'শরচ্চন্দ্র মিত্র', '1912', null)] },
    { en: 'Quentin Durward', author: 'Walter Scott', items: [e('kuintin-daroj-arda-q138771048', 'কুইণ্টিন্‌ ডারওয়ার্ড', 'শরচ্চন্দ্র মিত্র', '1911', null)] },
    { en: 'The Lay of the Last Minstrel', author: 'Walter Scott', items: [e('sheshabandir-gan-q120002124', 'শেষবন্দীর গান', 'রাখালদাস সেন', '1875', null)] },
    { en: 'Enoch Arden', author: 'Alfred Tennyson', items: [e('enak-arden-q109551672', 'এনক আর্ডেন', 'দুর্গাদাস লাহিড়ী', '1911', null, 'translation (full typed text)')] },
    { en: 'Mother', author: 'Maxim Gorky', items: [e('ma-myaksim-gorki-bimal-sen-q113529349', 'মা', 'বিমল সেন', '1950', null, 'translation (full typed text)', "Bangla Wikisource hosts it as public domain; we could not confirm the translator's dates.")] },
  ] },
  { key: 'india', en: 'Sanskrit & Indian classics', bn: 'সংস্কৃত ও ভারতীয় ক্লাসিক', books: [
    { en: 'The Mahabharata', author: 'Vyasa', items: [
      e('mahabharat-q124638710', 'মহাভারত', 'কাশীরাম দাস', '1801 edition', '17th century', 'the classic Bangla Mahabharata'),
      e('sachitra-kashidasi-ashtadash-parbba-mahabharat-q113551987', 'সচিত্র কাশীদাসী অষ্টাদশ-পর্ব্ব মহাভারত', 'কাশীরাম দাস', '1925 edition', '17th century', 'the classic Bangla Mahabharata'),
      e('mahabharat-upakramanikabhag-q109292493', 'মহাভারত (উপক্রমণিকাভাগ)', 'ঈশ্বরচন্দ্র বিদ্যাসাগর', '1893', '1891', 'translation (full typed text)'),
      e('mahabharat-rajashekhar-basu-q110068177', 'মহাভারত', 'রাজশেখর বসু', '1960', '1960', 'abridged translation (full typed text)'),
      e('chhotader-mahabharat-q110076563', 'ছোটদের মহাভারত', 'যোগীন্দ্রনাথ সরকার', '1945', '1937', 'retelling for children')] },
    { en: 'Meghaduta', author: 'Kalidasa', items: [e('mahakabi-kalidasakrit-meghadut-kabya-q138875070', 'মেঘদূত কাব্য', 'ভুবনচন্দ্র বসাক', '1861', null), e('meghadut-q134819308', 'মেঘদূত', 'বরদাচরণ মিত্র', '1893', null)] },
    { en: 'Kumarasambhava', author: 'Kalidasa', items: [e('kumarasambhab-q138874722', 'কুমারসম্ভব', 'প্যারীমোহন সেনগুপ্ত', '1860', null), e('kumarasambhab-kabya-q113552348', 'কুমারসম্ভব কাব্য', 'দীননাথ সান্যাল', '1907', null)] },
    { en: 'Raghuvamsha', author: 'Kalidasa', items: [e('raghubangsh-q138871056', 'রঘুবংশ', 'গোপালচন্দ্র চূড়ামণি', '1856', null), e('raghubangsh-pratham-bhag-q134777594', 'রঘুবংশ (প্রথম ভাগ)', 'নবীনচন্দ্র দাস', '1891', null)] },
    { en: 'Uttararamacharita', author: 'Bhavabhuti', items: [e('uttararamacharit-q134619081', 'উত্তররামচরিত', 'বিমলা দাসগুপ্তা', '1913', null)] },
    { en: 'Mrichchhakatika (The Little Clay Cart)', author: 'Shudraka', items: [e('mrichchhakatik-natak-q117074660', 'মৃচ্ছকটিক নাটক', 'রামময় তর্করত্ন', '1875', null), e('mrichchhakatik-q108904990', 'মৃচ্ছকটিক', 'জ্যোতিরিন্দ্রনাথ ঠাকুর', '1900', '1925')] },
    { en: 'Ratnavali', author: 'Harsha', items: [e('ratnabali-natak-q141142052', 'রত্নাবলী নাটক', 'রামনারায়ণ তর্করত্ন', '1857', '1886'), e('ratnabali-natak-q111762194', 'রত্নাবলী নাটক', 'জ্যোতিরিন্দ্রনাথ ঠাকুর', '1868', '1925')] },
    { en: 'Venisamhara', author: 'Bhatta Narayana', items: [e('benisanghar-natak-q111762387', 'বেণীসংহার নাটক', 'রামনারায়ণ তর্করত্ন', '1856', '1886'), e('benisanghar-natak-q108904937', 'বেণীসংহার নাটক', 'জ্যোতিরিন্দ্রনাথ ঠাকুর', '1901', '1925')] },
    { en: 'Gita Govinda', author: 'Jayadeva', items: [e('gitagobinda-q115180544', 'গীতগোবিন্দ', 'হরিমোহন বিদ্যাভূষণ', '1886', null), e('gitagobinda-q111949982', 'গীতগোবিন্দ', 'বিজয়চন্দ্র মজুমদার', '1914', '1942')] },
    { en: 'Hitopadesha', author: 'Narayana', items: [e('hitopadesh-q111988610', 'হিতোপদেশ', 'মৃত্যুঞ্জয় বিদ্যালঙ্কার', '1821', '1819'), e('hitopadesh-q111988599', 'হিতোপদেশ', 'মুক্তারাম বিদ্যাবাগীশ', '1860', null)] },
    { en: 'Panchatantra', author: 'Vishnu Sharma', items: [e('panchatantra-q119347026', 'পঞ্চতন্ত্র', 'তারাকান্ত কাব্যতীর্থ', '1905', null)] },
    { en: 'Vetala Panchavimshati', author: 'traditional', items: [e('betalapanchabingshati-q47975513', 'বেতালপঞ্চবিংশতি', 'ঈশ্বরচন্দ্র বিদ্যাসাগর', '1868 edition', '1891', 'retelling (full typed text)')] },
    { en: 'The Jataka tales', author: 'traditional (Pali)', items: [e('jatak-pratham-khanda-q106550970', 'জাতক (প্রথম খণ্ড, ছয় খণ্ডের প্রথম)', 'ঈশানচন্দ্র ঘোষ', '1916', null, 'complete translation, 6 volumes'), e('jatak-manjari-q136326057', 'জাতক-মঞ্জরী', 'ঈশানচন্দ্র ঘোষ', '1934', null, 'selection')] },
    { en: 'Dhammapada', author: 'traditional (Pali)', items: [e('dhammapad-satishachandra-mitra-q105730565', 'ধম্মপদ', 'সতীশচন্দ্র মিত্র', '1905', null, 'translation (full typed text)'), e('dhammapad-q117256005', 'ধম্মপদ', 'চারুচন্দ্র বসু', '1905', null)] },
    { en: 'The Rigveda', author: 'Vedic', items: [e('rigbed-sanghita-h17ec5bd9', 'ঋগ্বেদ সংহিতা', 'রমেশচন্দ্র দত্ত', '1883', '1909')] },
    { en: 'Bhagavata Purana', author: 'Vyasa', items: [e('shrimadbhagabatam-h02e27461', 'শ্রীমদ্ভাগবতম্‌', 'রামনারায়ণ বিদ্যারত্ন', '1878', null)] },
  ] },
  { key: 'mideast', en: 'Persian, Arabic & scripture', bn: 'ফারসি, আরবি ও ধর্মগ্রন্থ', books: [
    { en: 'Hatim Tai', author: 'Persian romance', items: [ia('dli.bengal.10689.8018', 'হাতেমতাই', 'ঈশ্বরচন্দ্র সরকার', '1878', null, 'translation', 'Printed 1878; translator\'s dates not confirmed.'), ia('dli.bengal.10689.5238', 'হাতেমতাই', 'বিজয়নাথ মুখোপাধ্যায়', '1888', null, 'translation', 'Printed 1888; translator\'s dates not confirmed.'), e('hatem-taj-i-q129175688', 'হাতেম্‌ তায়ি', 'গোলাম রব্বানী ও অন্যান্য', '1861', null), e('hatematai-hc35d9d41', 'হাতেমতাই', 'অধরচন্দ্র মিত্র', '1897', null)] },
    { en: 'The Gospels (Injil)', author: 'scripture', items: [e('injil-mukaddas-q112034685', 'ইঞ্জিল মুকদ্দস্‌', 'হারাণচন্দ্র রাহা', '1878', null)] },
    { en: 'The Bible', author: 'scripture', items: [e('baibel-puratan-nij-m-o-natun-nij-m-q20160290', 'বাইবেল পুরাতন নিয়ম ও নতুন নিয়ম', 'Bible Society translation', 'old edition', null)] },
  ] },
];
