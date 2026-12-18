// Curated directories. Facts here are bibliographic (titles, compilers and
// their death dates). No hadith text, grading or commentary is stored.
// External URLs are recorded for the link monitor (scripts/check-links.mjs).

const sunnah = (slug, label = 'Sunnah.com (Arabic + English)') => ({ url: `https://sunnah.com/${slug}`, label });

export const HADITH_COLLECTIONS = [
  { slug: 'bukhari', en: 'Sahih al-Bukhari', ar: 'صحيح البخاري', compiler: 'Imam Muhammad ibn Ismaʿil al-Bukhari (d. 256 AH / 870 CE)', about: 'The most widely relied-upon collection of authentic (sahih) hadith in Sunni scholarship, arranged by topic.', links: [sunnah('bukhari')] },
  { slug: 'muslim', en: 'Sahih Muslim', ar: 'صحيح مسلم', compiler: 'Imam Muslim ibn al-Hajjaj (d. 261 AH / 875 CE)', about: 'The second of the two Sahih collections, noted for grouping the chains of each narration together.', links: [sunnah('muslim')] },
  { slug: 'abudawud', en: "Sunan Abi Dawud", ar: 'سنن أبي داود', compiler: 'Abu Dawud Sulayman ibn al-Ashʿath (d. 275 AH / 889 CE)', about: 'One of the six major collections, focused on hadith used in deriving legal rulings.', links: [sunnah('abudawud')] },
  { slug: 'tirmidhi', en: "Jamiʿ at-Tirmidhi", ar: 'جامع الترمذي', compiler: 'Abu ʿIsa Muhammad al-Tirmidhi (d. 279 AH / 892 CE)', about: 'One of the six major collections; the compiler comments on the grading and legal use of many narrations.', links: [sunnah('tirmidhi')] },
  { slug: 'nasai', en: "Sunan an-Nasaʾi", ar: 'سنن النسائي', compiler: 'Ahmad ibn Shuʿayb al-Nasaʾi (d. 303 AH / 915 CE)', about: 'One of the six major collections, known for the strictness of its compiler.', links: [sunnah('nasai')] },
  { slug: 'ibnmajah', en: 'Sunan Ibn Majah', ar: 'سنن ابن ماجه', compiler: 'Muhammad ibn Yazid Ibn Majah (d. 273 AH / 887 CE)', about: 'Usually counted as the sixth of the six major collections.', links: [sunnah('ibnmajah')] },
  { slug: 'malik', en: 'Muwatta Malik', ar: 'موطأ مالك', compiler: 'Imam Malik ibn Anas (d. 179 AH / 795 CE)', about: 'One of the earliest surviving compilations of hadith and the practice of the people of Madinah.', links: [sunnah('malik')] },
  { slug: 'riyadussalihin', en: 'Riyad as-Salihin', ar: 'رياض الصالحين', compiler: 'Imam Yahya ibn Sharaf al-Nawawi (d. 676 AH / 1277 CE)', about: 'A widely taught selection of hadith on character, worship and conduct, arranged by theme.', links: [sunnah('riyadussalihin')] },
  { slug: 'adab', en: 'Al-Adab al-Mufrad', ar: 'الأدب المفرد', compiler: 'Imam Muhammad ibn Ismaʿil al-Bukhari (d. 256 AH / 870 CE)', about: 'Al-Bukhari’s separate collection on manners and ethics.', links: [sunnah('adab')] },
  { slug: 'nawawi40', en: "Al-Arbaʿin al-Nawawiyyah (Forty Hadith)", ar: 'الأربعون النووية', compiler: 'Imam Yahya ibn Sharaf al-Nawawi (d. 676 AH / 1277 CE)', about: 'Forty-two foundational hadith, traditionally memorised as an introduction to the religion.', links: [sunnah('nawawi40')] },
  { slug: 'hisn', en: 'Hisn al-Muslim (Fortress of the Muslim)', ar: 'حصن المسلم', compiler: "Saʿid ibn ʿAli ibn Wahf al-Qahtani (d. 1440 AH / 2018 CE)", about: 'A compact handbook of supplications (duʿa) and remembrance (dhikr) from the Quran and Sunnah.', links: [sunnah('hisn')] },
];

const qcom = { url: 'https://quran.com/1:1/tafsirs', label: 'Quran.com tafsir viewer (choose the work where offered)' };
export const TAFSIR_WORKS = [
  { en: 'Tafsir Ibn Kathir', ar: 'تفسير القرآن العظيم (ابن كثير)', author: 'Ismaʿil ibn ʿUmar Ibn Kathir (d. 774 AH / 1373 CE)', about: 'Classical commentary explaining the Quran by the Quran, hadith and the sayings of the early generations. English and Bengali versions in circulation are modern translations or abridgements with their own rights.', links: [qcom] },
  { en: 'Tafsir al-Tabari (Jamiʿ al-Bayan)', ar: 'جامع البيان عن تأويل آي القرآن', author: 'Muhammad ibn Jarir al-Tabari (d. 310 AH / 923 CE)', about: 'The foundational early commentary, collecting narrated interpretations with their chains.', links: [qcom] },
  { en: 'Tafsir al-Qurtubi', ar: 'الجامع لأحكام القرآن', author: 'Abu ʿAbdullah al-Qurtubi (d. 671 AH / 1273 CE)', about: 'Classical commentary with particular attention to legal rulings.', links: [qcom] },
  { en: "Tafsir al-Saʿdi", ar: 'تيسير الكريم الرحمن', author: "ʿAbd al-Rahman ibn Nasir al-Saʿdi (d. 1376 AH / 1956 CE)", about: 'A concise, accessible modern commentary.', links: [qcom] },
  { en: 'Tafsir al-Jalalayn', ar: 'تفسير الجلالين', author: 'Jalal al-Din al-Mahalli (d. 864 AH / 1459 CE) and Jalal al-Din al-Suyuti (d. 911 AH / 1505 CE)', about: 'A brief classical commentary, widely used in teaching.', links: [qcom] },
  { en: "Maʿariful Quran", ar: 'معارف القرآن', author: 'Mufti Muhammad Shafiʿ (d. 1396 AH / 1976 CE)', about: 'Influential Urdu commentary from the Indian subcontinent, also translated into English and Bengali.', links: [qcom] },
  { en: 'Explanatory notes: Bengali translation', ar: 'حواشي الترجمة البنغالية', author: 'Dr. Abu Bakr Muhammad Zakaria (QuranEnc edition)', about: 'Hosted in the NIMONAS Quran reader: turn on “Translator’s notes” to read them under each ayah, shown separately from the translation.', links: [{ url: '/quran/1/', label: 'Open in the NIMONAS reader' }] },
];

export const MEDIA_SOURCES = [
  { name: 'EveryAyah', url: 'https://everyayah.com/', about: 'Ayah-by-ayah recitation files from many reciters. Streamed by the NIMONAS reader; we do not rehost them (the site states no licence).' },
  { name: 'QuranicAudio', url: 'https://quranicaudio.com/', about: 'Complete surah recitations by a large number of reciters.' },
  { name: 'Quran.com', url: 'https://quran.com/', about: 'Recitation, translations and tafsir viewer.' },
];

// Sources used today (rendered on /about/sources/).
export const OPEN_SOURCES = [
  { name: 'Project Gutenberg', url: 'https://www.gutenberg.org/', content: 'Catalogue metadata (pg_catalog.csv extract), 30-day download counts (RDF feed) and links to its EPUB, Kindle, HTML and text editions', terms: 'Works public domain in the USA; PG trademark licence applies to its editions', use: 'Metadata indexed; files linked at gutenberg.org, not rehosted' },
  { name: 'Bangla Wikisource (উইকিসংকলন)', url: 'https://bn.wikisource.org/', content: 'Bangla book editions listed on author pages: title, people and roles, edition year, genre, proofreading status and licence tag (from the official Wikimedia dump)', terms: 'Public-domain or freely licensed works only (Wikisource policy); page text CC BY-SA 4.0', use: 'Metadata indexed; books read at bn.wikisource.org; EPUB/PDF via Wikisource\'s ws-export only for transcribed texts with a PD or CC licence tag' },
  { name: 'King Fahd Glorious Quran Printing Complex via Quranpedia.net', url: 'https://api.quranpedia.net/dumps/LICENSE.md', content: 'Quran text, Hafs ʿan ʿAsim', terms: 'Free to use in websites; credit required when republished as a dataset', use: 'Displayed verbatim with credit' },
  { name: 'Tanzil Project', url: 'https://tanzil.net/docs/text_license', content: 'Uthmani and simple-clean Quran text; surah and juz metadata', terms: 'CC BY 3.0, verbatim copies only', use: 'Independent cross-check of the Arabic text; vowel-free text for search matching; juz boundaries' },
  { name: 'QuranEnc.com (The Noble Quran Encyclopedia)', url: 'https://quranenc.com/en/home/api', content: 'Bengali translation by Dr. Abu Bakr Muhammad Zakaria (v1.1.1); English translation, Saheeh International (v1.1.2), with notes', terms: 'Republishing allowed without modification, with credit and version number', use: 'Displayed verbatim with translator, publisher and version' },
  { name: 'quran-json dataset', url: 'https://github.com/risan/quran-json', content: 'Packaging of the above with SHA-256 checksums', terms: 'CC BY-SA 4.0 (each source keeps its own terms)', use: 'Pinned commit; checksums verified on every build' },
  { name: 'EveryAyah', url: 'https://everyayah.com/', content: 'Recitation audio', terms: 'No licence stated', use: 'Streamed from the source only, never rehosted' },
  { name: 'Sunnah.com', url: 'https://sunnah.com/', content: 'Hadith collections', terms: 'Linked, not copied', use: 'Outbound links from the Hadith Library' },
  { name: 'Quran.com', url: 'https://quran.com/', content: 'Tafsir viewer', terms: 'Linked, not copied', use: 'Outbound tafsir link on each ayah' },
  { name: 'Google Noto, Inter, Literata (via Fontsource)', url: 'https://fontsource.org/', content: 'Web fonts for Bengali, Arabic and Latin text', terms: 'SIL Open Font License 1.1', use: 'Self-hosted' },
];
