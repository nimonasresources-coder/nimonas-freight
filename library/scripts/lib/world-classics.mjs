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
