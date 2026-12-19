// Three curated reading rooms: Sufi & Muslim Masters, Nobel Prize writers, and Mind & Self.
// Copyright rule (same as Modern Classics): the author AND the translator died in 1965 or earlier
// (public domain in Bangladesh and India, life + 60), and the English edition we link was published
// in 1930 or earlier (public domain in the USA). Checked against the Project Gutenberg catalogue and
// the Internet Archive, December 2026. A work is linked by `pg` (Gutenberg number, read on this site)
// or `ia` (Internet Archive scan, opens there). `ab` is a LibriVox recording on this site (by its id).
// `yt` is a YouTube SEARCH (we cannot vouch for each upload, so we never link single videos).
const w = (t, bn, src, why = '', ab = '') => ({ t, bn, ...src, why, ab });

export const SUFI_MASTERS = {
  path: '/masters/',
  eyebrow: 'NIMONAS LIBRARY · SUFI & MUSLIM MASTERS',
  h1: 'Rumi, Ghazali, Hafiz and the great Muslim masters',
  bn: 'রুমি, গাজ্জালি, হাফিজ, সাদি: মুসলিম মনীষীদের অমর বই',
  title: 'Rumi, Imam Ghazali, Hafiz, Saadi, Iqbal: read free | সুফি ও মুসলিম মনীষী | NIMONAS LIBRARY',
  desc: "Read free: Rumi's Masnavi and Divan-e Shams, Imam Ghazali's Alchemy of Happiness and Confessions, the Divan of Hafiz, Saadi's Gulistan and Bustan, Iqbal, Ibn Tufayl, Ibn Sina, Ibn Khaldun, al-Biruni. Classic English translations, with audiobooks.",
  lead: 'Eight centuries of wisdom on God, the heart and the good life, in the classic English translations that are free for everyone. Read here, or listen.',
  leadBn: 'আল্লাহর প্রেম, হৃদয়ের পরিশুদ্ধি আর সুন্দর জীবনের কথা: আট শতাব্দীর জ্ঞান, বিনামূল্যে পড়ুন ও শুনুন।',
  notice: '<b>A note on the poetry.</b> Rumi, Hafiz and the Sufi poets speak of wine, the cup-bearer and the Beloved as symbols: the "wine" is the love of Allah and the "tavern" is the gathering of remembrance. The translators explain this in their introductions. <span lang="bn">সুফি কবিতায় "শরাব", "সাকি", "প্রিয়তম": এগুলো প্রতীক; অর্থ আল্লাহর প্রেম ও জিকির।</span>',
  sections: [
    { id: 'rumi', h: 'Jalaluddin Rumi', bn: 'মাওলানা জালালুদ্দিন রুমি', life: '1207–1273 · Konya', about: 'The poet of divine love. His Masnavi, 25,000 couplets of stories and wisdom, is called "the Quran in Persian".', aboutBn: 'ঐশী প্রেমের কবি। তাঁর মসনবিকে বলা হয় "ফারসি ভাষার কুরআন"।', yt: 'Rumi Masnavi audiobook English Nicholson',
      items: [
        w('The Mathnawi, Books I–II (Nicholson)', 'মসনবি, প্রথম ও দ্বিতীয় খণ্ড', { ia: 'in.ernet.dli.2015.151299' }, 'The great scholarly translation by R. A. Nicholson, 1926.'),
        w('The Mathnawi, Books III–IV (Nicholson)', 'মসনবি, তৃতীয় ও চতুর্থ খণ্ড', { ia: 'in.ernet.dli.2015.374479' }, 'Nicholson, 1930.'),
        w('The Mesnevi, Book I (Redhouse)', 'মসনবি, প্রথম খণ্ড', { pg: 61724 }, 'With the lives of Rumi and his family, 1881.'),
        w('Masnavi: the spiritual couplets, abridged (Whinfield)', 'মসনবি: সংক্ষিপ্ত', { ia: 'masnaviimanavi' }, 'The best-loved stories from all six books, 1898.'),
        w('Selected Poems from the Divan-e Shams', 'দিওয়ানে শামস: নির্বাচিত কবিতা', { ia: 'in.ernet.dli.2015.52959' }, "Rumi's lyric love poems to God, Nicholson 1898."),
        w('The Persian Mystics: Rumi', 'পারস্যের মরমি কবি: রুমি', { pg: 45159 }, 'A short, beautiful selection.'),
        w('The Festival of Spring, from the Divan', 'বসন্ত উৎসব: দিওয়ান থেকে', { pg: 57068 }, 'Odes of Rumi in English verse.'),
      ] },
    { id: 'ghazali', h: 'Imam al-Ghazali', bn: 'ইমাম আবু হামিদ আল-গাজ্জালি', life: '1058–1111 · Tus, Baghdad', about: 'Hujjat al-Islam, "the Proof of Islam". A great scholar who left fame behind to purify his heart, and wrote of the way back to Allah.', aboutBn: 'হুজ্জাতুল ইসলাম। খ্যাতি ছেড়ে আত্মশুদ্ধির পথে গিয়েছিলেন; লিখেছেন আল্লাহর দিকে ফেরার পথ।', yt: 'Imam Ghazali Alchemy of Happiness audiobook English',
      items: [
        w('The Alchemy of Happiness (Kimiya-e Saadat)', 'কিমিয়ায়ে সাআদাত: সৌভাগ্যের পরশমণি', { ia: 'alchemyofhappine00algh' }, 'Know yourself, know your Lord: the most loved book of self-purification. Claud Field, 1910.'),
        w('The Confessions (Deliverance from Error)', 'আল-মুনকিজ মিনাদ দালাল: ভ্রান্তি থেকে মুক্তি', { pg: 58977 }, 'His own story of doubt, crisis and certainty.', 'confessionsalghazali_1610_librivox'),
      ] },
    { id: 'hafiz', h: 'Hafiz of Shiraz', bn: 'হাফিজ শিরাজি', life: 'c. 1315–1390 · Shiraz', about: 'He knew the Quran by heart, hence "Hafiz". His Divan is the most-read book of poetry in Persian.', aboutBn: 'কুরআনের হাফেজ ছিলেন বলেই নাম হাফিজ। তাঁর দিওয়ান ফারসি ভাষার সবচেয়ে বেশি পড়া কাব্য।', yt: 'Hafiz poems reading Gertrude Bell',
      items: [
        w('Poems from the Divan of Hafiz (Gertrude Bell)', 'দিওয়ানে হাফিজ: নির্বাচিত কবিতা', { pg: 74883 }, 'The most beautiful English Hafiz, 1897.', 'poems_divanofhafiz_1504_librivox'),
        w('The Divan, Volume 1 (Wilberforce Clarke)', 'দিওয়ানে হাফিজ: সম্পূর্ণ, প্রথম খণ্ড', { ia: 'thedivan01hafiuoft' }, 'The complete Divan with Sufi commentary, 1891.'),
        w('Songs of Hafiz (Underwood)', 'হাফিজের গান', { pg: 77453 }, 'A short selection in English verse.'),
      ] },
    { id: 'saadi', h: 'Sheikh Saadi', bn: 'শেখ সাদি', life: 'c. 1210–1292 · Shiraz', about: 'The teacher of manners. Children across Bengal, Iran and India grew up on the stories of the Gulistan.', aboutBn: 'আদব ও নৈতিকতার শিক্ষক। গুলিস্তাঁর গল্প শুনে বড় হয়েছে বাংলা, ইরান ও ভারতের শিশুরা।', yt: 'Sheikh Saadi Gulistan stories English audiobook',
      items: [
        w('The Gulistan, or Rose Garden (Eastwick)', 'গুলিস্তাঁ: গোলাপ বাগান', { ia: 'gulistanorrosega00sadiuoft' }, 'Short stories with a moral, in prose and verse, 1880.'),
        w('The Bustan, or Orchard (Wilberforce Clarke)', 'বুস্তাঁ: ফলের বাগান', { ia: 'bstnbyshaikh00sadiuoft' }, 'Poems on justice, kindness, humility and love, 1879.'),
        w("The Poetry of Sa'di: a selection", 'সাদির কবিতা', {}, 'Listen to a selection.', 'poetry_of_sadi_1507_librivox'),
      ] },
    { id: 'iqbal', h: 'Allama Muhammad Iqbal', bn: 'আল্লামা মুহাম্মদ ইকবাল', life: '1877–1938 · Lahore', about: 'The poet-philosopher of the East, who called Muslims to discover the self (khudi) and rise.', aboutBn: 'প্রাচ্যের কবি-দার্শনিক; "খুদি" বা আত্মসত্তা জাগানোর ডাক দিয়েছিলেন।', yt: 'Allama Iqbal Secrets of the Self English',
      items: [
        w('The Secrets of the Self (Asrar-e Khudi)', 'আসরারে খুদি: আত্মার রহস্য', { pg: 57317 }, 'His philosophical poem, translated by Nicholson, 1920.'),
        w('The Reconstruction of Religious Thought in Islam', 'ইসলামে ধর্মীয় চিন্তার পুনর্গঠন', { ia: 'in.ernet.dli.2015.463850' }, 'His famous lectures (written in English).'),
        w('The Development of Metaphysics in Persia', 'পারস্যে অধিবিদ্যার বিকাশ', { pg: 41707 }, 'His doctoral thesis on Persian thought, 1908.'),
      ] },
    { id: 'persian-classics', h: 'Jami, Nizami and Ferdowsi', bn: 'জামি, নিজামি ও ফেরদৌসি', life: 'Persian classics', about: 'The great love stories and epics of Persian literature.', aboutBn: 'ফারসি সাহিত্যের অমর প্রেমকাহিনি ও মহাকাব্য।', yt: 'Yusuf and Zulaikha Jami story English',
      items: [
        w('Yusuf and Zulaikha (Jami)', 'ইউসুফ-জুলেখা', { ia: 'ysufzulaikhapo00jamiuoft' }, 'The story of Prophet Yusuf (peace be upon him) as a Sufi poem. Griffith, 1882.'),
        w('The Persian Mystics: Jami', 'পারস্যের মরমি কবি: জামি', { pg: 45158 }, 'A short selection.'),
        w('Laili and Majnun (Nizami)', 'লায়লা-মজনু', { ia: 'lovesoflailmaj00nizauoft' }, 'The most famous love story of the East. Atkinson.'),
        w('The Shahnama, Volume 1 (Ferdowsi)', 'শাহনামা', { ia: 'shahnama01firduoft' }, 'The Persian Book of Kings: Rustam and Sohrab. Warner, 1905.'),
        w('The Persian Literature anthology', 'ফারসি সাহিত্য সংকলন', { pg: 10315 }, 'Shahnama, Hafiz and more in one volume.'),
      ] },
    { id: 'sufis', h: 'Ibn Arabi, Hujwiri and the Sufi path', bn: 'ইবনুল আরাবি, হুজবিরি ও সুফি পথ', life: 'Classics of tasawwuf', about: 'Hujwiri (Data Ganj Bakhsh of Lahore) wrote the oldest Persian book on Sufism.', aboutBn: 'লাহোরের দাতা গঞ্জবখশ হুজবিরি লিখেছেন সুফিবাদের প্রাচীনতম ফারসি গ্রন্থ।', yt: 'Kashf al Mahjub Hujwiri English audiobook',
      items: [
        w('Kashf al-Mahjub: The Revelation of the Veiled (Hujwiri)', 'কাশফুল মাহজুব', { pg: 64786 }, 'Translated by Nicholson, 1911.'),
        w('Tarjuman al-Ashwaq: mystical odes (Ibn Arabi)', 'তারজুমানুল আশওয়াক', { ia: 'tarjumanalashwaq00ibnaiala' }, 'Nicholson, 1911.'),
        w('The Mystics of Islam (Nicholson)', 'ইসলামের মরমি সাধকগণ', { pg: 67388 }, 'The clearest short introduction to Sufism.'),
        w('Mystics and Saints of Islam (Claud Field)', 'ইসলামের সাধক ও আউলিয়া', { pg: 24314 }, 'Lives of Rabia, Junayd, Bayazid, Abdul Qadir Jilani and more.'),
      ] },
    { id: 'philosophers', h: 'Ibn Tufayl, Ibn Sina, Ibn Khaldun and al-Biruni', bn: 'ইবনে তুফাইল, ইবনে সিনা, ইবনে খালদুন ও আল-বিরুনি', life: 'Philosophy, science and history', about: 'The thinkers of the golden age, whose books shaped the world.', aboutBn: 'মুসলিম স্বর্ণযুগের চিন্তাবিদ, যাঁদের বই বদলে দিয়েছিল পৃথিবী।', yt: 'Hayy ibn Yaqzan audiobook English',
      items: [
        w('Hayy ibn Yaqzan (Ibn Tufayl)', 'হাই ইবনে ইয়াকজান', { pg: 16831 }, 'A boy alone on an island finds God through reason: the first philosophical novel.', 'improvement_human_reason_2308_librivox'),
        w('A Compendium on the Soul (Ibn Sina)', 'আত্মা বিষয়ক সংক্ষিপ্ত গ্রন্থ: ইবনে সিনা', { pg: 58186 }, 'Avicenna on the soul and the mind.'),
        w('Selections from the Muqaddimah (Ibn Khaldun)', 'মুকাদ্দিমা: নির্বাচিত অংশ', { ia: 'selectionfrompro00ibnk' }, 'Arabic text with English notes, 1905: the father of sociology.'),
        w("Alberuni's India, Volume 1", 'আল-বিরুনির ভারততত্ত্ব', { pg: 79672 }, 'The first great study of India, written in 1030.'),
        w('The Travels of Ibn Battuta (audiobook)', 'ইবনে বতুতার সফরনামা', {}, 'He travelled 120,000 km, through Bengal too.', 'travels_of_ibn_batuta_1909_librivox'),
      ] },
    { id: 'more', h: 'More wisdom and history', bn: 'আরও জ্ঞান ও ইতিহাস', life: 'Classic books', about: 'Respectful classics on the Prophet, Islamic civilization and Arabic literature.', aboutBn: 'নবীজি (সা.), ইসলামি সভ্যতা ও আরবি সাহিত্য নিয়ে শ্রদ্ধাপূর্ণ ক্লাসিক।', yt: '',
      items: [
        w('The Spirit of Islam (Syed Ameer Ali)', 'দ্য স্পিরিট অব ইসলাম: সৈয়দ আমীর আলী', { ia: 'spiritofislmhi00alisrich' }, 'The classic life of the Prophet and history of Islamic ideals, 1922.', 'spiritofislam_2601_librivox'),
        w('The Speeches and Table-Talk of the Prophet Muhammad', 'নবীজির (সা.) বাণী', { pg: 58426 }, 'Verses and hadith collected by Lane-Poole, 1882.'),
        w('The Preaching of Islam (T. W. Arnold)', 'ইসলাম প্রচারের ইতিহাস', { pg: 66960 }, 'How Islam spread by peaceful preaching, Bengal included.'),
        w('A Literary History of the Arabs (Nicholson)', 'আরবি সাহিত্যের ইতিহাস', { pg: 37985 }, ''),
        w('Arabian Wisdom: sayings from the Arabic', 'আরবি প্রজ্ঞা', { pg: 33109 }, 'Proverbs and wise sayings.'),
        w('Bagh o Bahar: Tales of the Four Dervishes', 'বাগ ও বাহার: চার দরবেশের কিসসা', { pg: 12370 }, 'The famous tale cycle linked to Amir Khusrau.'),
      ] },
  ],
};

// Nobel Prize in Literature: laureates whose books (in English, ≤1930) are free in Bangladesh, India and the USA.
// Not listed, because they or their translators died after 1965: Pearl Buck, Russell, Camus, Steinbeck,
// Hemingway's and Faulkner's later books, Mann's and Hesse's other translations, and every living writer.
const n = (year, h, bn, nat, life, about, items, yt = '') => ({ id: 'y' + year, year, h, bn, life: `${year} · ${nat} · ${life}`, about, items, yt });
export const NOBEL = {
  path: '/nobel-laureates/',
  eyebrow: 'NIMONAS LIBRARY · NOBEL PRIZE IN LITERATURE',
  h1: 'Nobel Prize writers, free to read',
  bn: 'নোবেলজয়ী লেখকদের বই, বিনামূল্যে',
  title: 'Nobel Prize in Literature: read the laureates free | নোবেলজয়ী লেখক | NIMONAS LIBRARY',
  desc: 'Read free books by Nobel Prize winners: Tagore, Kipling, Sienkiewicz, Lagerlöf, Hamsun, Yeats, Shaw, Thomas Mann, Sinclair Lewis, Galsworthy, T. S. Eliot, Faulkner, Hemingway, Hesse and more, with audiobooks.',
  lead: 'From Rabindranath Tagore, the first Asian laureate, to Hemingway: the books of Nobel Prize winners that are free in Bangladesh, India and the USA, in order of the prize year.',
  leadBn: 'রবীন্দ্রনাথ ঠাকুর থেকে হেমিংওয়ে: নোবেলজয়ী লেখকদের যে বইগুলো এখন কপিরাইটমুক্ত।',
  notice: "<b>Why not every laureate?</b> A book is free in Bangladesh and India 60 years after its author's (and translator's) death, and in the USA 95 years after it was published. Laureates who died after 1965, such as Pearl Buck, Albert Camus or Gabriel García Márquez, are still under copyright, so we do not link them. <span lang=\"bn\">যাঁদের বই এখনো কপিরাইটের আওতায়, তাঁদের বই আমরা দিই না।</span>",
  sections: [
    n(1902, 'Theodor Mommsen', 'থিওডর মমসেন', 'Germany', '1817–1903', 'Historian of ancient Rome.', [w('The History of Rome', 'রোমের ইতিহাস', { pg: 10706 }, 'The work that won the prize.')]),
    n(1903, 'Bjørnstjerne Bjørnson', 'বিয়র্নস্টিয়ের্নে বিয়র্নসন', 'Norway', '1832–1910', 'Poet and novelist of Norwegian village life.', [w('A Happy Boy', 'আ হ্যাপি বয়', { pg: 12633 }, 'A gentle novel of a boy growing up.'), w('Poems and Songs', 'কবিতা ও গান', { pg: 6619 })]),
    n(1904, 'Frédéric Mistral and José Echegaray', 'ফ্রেদেরিক মিস্ত্রাল ও হোসে এচেগারাই', 'France, Spain', '', 'A poet of Provence and a Spanish playwright shared the prize.', [w('Mirèio, a Provençal Poem (Mistral)', 'মিরেইও', { pg: 56008 }), w('The Great Galeoto (Echegaray)', 'দ্য গ্রেট গালেওতো', { pg: 55981 }, 'A drama of how gossip destroys.')]),
    n(1905, 'Henryk Sienkiewicz', 'হেনরিক সিয়েনকিয়েভিচ', 'Poland', '1846–1916', 'The great historical novelist of Poland.', [w('Quo Vadis', 'কো ভাদিস', { pg: 2853 }, "Rome in Nero's time: one of the best-selling novels ever.", 'quo_vadis_dl_librivox'), w('With Fire and Sword', 'উইথ ফায়ার অ্যান্ড সোর্ড', { pg: 37027 })], 'Quo Vadis audiobook'),
    n(1906, 'Giosuè Carducci', 'জোসুয়ে কারদুচ্চি', 'Italy', '1835–1907', "Italy's national poet.", [w('Poems of Carducci', 'কারদুচ্চির কবিতা', { pg: 56711 })]),
    n(1907, 'Rudyard Kipling', 'রুডইয়ার্ড কিপলিং', 'Britain, born in India', '1865–1936', 'The youngest laureate ever, at 41.', [w('The Jungle Book', 'দ্য জাঙ্গল বুক', { pg: 236 }, 'Mowgli, Baloo and Bagheera.', 'jungle_book_mh_0808_librivox'), w('Kim', 'কিম', { pg: 2226 }, 'An orphan boy on the roads of India.', 'kim_ap_librivox'), w('Just So Stories', 'জাস্ট সো স্টোরিজ', { pg: 2781 }, '', 'just_so_stories')], 'Kipling Jungle Book audiobook'),
    n(1909, 'Selma Lagerlöf', 'সেলমা লাগেরলোফ', 'Sweden', '1858–1940', 'The first woman to win the literature prize.', [w('The Wonderful Adventures of Nils', 'নিলসের আশ্চর্য অভিযান', { pg: 10935 }, 'A boy flies across Sweden on a goose.', 'wonderful_adventures_nils_0901_librivox')]),
    n(1911, 'Maurice Maeterlinck', 'মরিস মেটারলিংক', 'Belgium', '1862–1949', 'Playwright and nature writer.', [w('The Blue Bird', 'দ্য ব্লু বার্ড', { pg: 8606 }, 'Two children search for the bird of happiness.', 'bluebird_1612_librivox'), w('The Life of the Bee', 'মৌমাছির জীবন', { pg: 4511 }, 'A poetic classic of nature writing.')]),
    n(1912, 'Gerhart Hauptmann', 'গেরহার্ট হাউপ্টমান', 'Germany', '1862–1946', 'The great German dramatist.', [w('Dramatic Works, Volume I', 'নাট্যসমগ্র, প্রথম খণ্ড', { pg: 9971 }, 'Includes The Weavers.')]),
    n(1913, 'Rabindranath Tagore', 'রবীন্দ্রনাথ ঠাকুর', 'Bengal', '1861–1941', 'The first laureate from Asia, for Gitanjali. Our own poet.', [w('Gitanjali (Song Offerings)', 'গীতাঞ্জলি', { pg: 7164 }, 'The book that won the prize, with Yeats\'s introduction.', 'gitanjali_1002_librivox'), w('The Home and the World', 'ঘরে বাইরে', { pg: 7166 }, '', 'homeandtheworld_0908_librivox'), w('The Gardener', 'দ্য গার্ডেনার', { pg: 6686 }, '', 'the_gardener_1707_librivox'), w('Stray Birds', 'স্ট্রে বার্ডস', { pg: 6524 }), w('The Crescent Moon', 'শিশু', { pg: 6520 }, '', 'crescent_moon_1608_librivox'), w('Sadhana', 'সাধনা', { pg: 6842 }, 'His lectures on the meaning of life.', 'sadhana_realisation_librivox')], 'Tagore Gitanjali English reading'),
    n(1915, 'Romain Rolland', 'রোমাঁ রোলাঁ', 'France', '1866–1944', 'Novelist of the human spirit, friend of Tagore and Gandhi.', [w('Jean-Christophe, Volume I', 'জাঁ ক্রিস্তফ', { pg: 7979 }, 'The life of a musician of genius.', 'jeanchristophevol1_2105_librivox')]),
    n(1920, 'Knut Hamsun', 'কনুট হামসুন', 'Norway', '1859–1952', 'Father of the modern psychological novel.', [w('Hunger', 'হাঙ্গার', { pg: 8387 }, 'A starving writer in the city: the novel that began modern fiction.', 'hunger_gw_librivox'), w('Growth of the Soil', 'গ্রোথ অব দ্য সয়েল', { pg: 10984 }, 'The book that won the prize.', 'growth_soil_1009_librivox')]),
    n(1921, 'Anatole France', 'আনাতোল ফ্রাঁস', 'France', '1844–1924', 'Master of irony and clear French prose.', [w('Penguin Island', 'পেঙ্গুইন আইল্যান্ড', { pg: 1930 }, 'A satire of human history.', 'penguin_island_ms_librivox'), w('The Crime of Sylvestre Bonnard', 'সিলভেস্ত্র বোনারের অপরাধ', { pg: 2123 }, 'A gentle old scholar\'s story.')]),
    n(1923, 'W. B. Yeats', 'ডব্লিউ বি ইয়েটস', 'Ireland', '1865–1939', "Ireland's greatest poet, and Tagore's friend.", [w('The Wild Swans at Coole', 'দ্য ওয়াইল্ড সোয়ানস অ্যাট কুল', { pg: 32491 }), w('The Wind Among the Reeds', 'দ্য উইন্ড অ্যামং দ্য রিডস', { pg: 32233 }, '', 'wind_among_the_reeds_2001_librivox'), w('The Celtic Twilight', 'দ্য কেল্টিক টোয়াইলাইট', { pg: 10459 }, '', 'celtictwilight_1408_librivox')], 'W B Yeats poems reading'),
    n(1924, 'Władysław Reymont', 'ভ্লাদিস্লাভ রেইমন্ট', 'Poland', '1867–1925', 'The epic of village life.', [w('The Peasants, Volume 1', 'দ্য পেজেন্টস', { pg: 75846 }, 'The book that won the prize.')]),
    n(1925, 'George Bernard Shaw', 'জর্জ বার্নার্ড শ', 'Ireland', '1856–1950', 'The witty playwright who won both the Nobel and an Oscar.', [w('Pygmalion', 'পিগম্যালিয়ন', { pg: 3825 }, 'A flower girl becomes a lady (My Fair Lady).', 'pygmalion_0906_librivox'), w('Saint Joan', 'সেন্ট জোন', { pg: 76323 }), w('Major Barbara', 'মেজর বারবারা', { pg: 3790 })]),
    n(1926, 'Grazia Deledda', 'গ্রাৎসিয়া দেলেদ্দা', 'Italy', '1871–1936', 'Novelist of the island of Sardinia.', [w('Ashes (Cenere)', 'ছাই', { pg: 63962 })]),
    n(1927, 'Henri Bergson', 'অঁরি বের্গসোঁ', 'France', '1859–1941', 'Philosopher of time, memory and creativity.', [w('Creative Evolution', 'সৃজনশীল বিবর্তন', { pg: 26163 }), w('Laughter', 'হাসি: হাস্যরসের অর্থ', { pg: 4352 }), w('Time and Free Will', 'সময় ও স্বাধীন ইচ্ছা', { pg: 56852 }), w('An Introduction to Metaphysics (audiobook)', 'অধিবিদ্যার ভূমিকা', {}, '', 'introduction_to_metaphysics_0909_librivox')]),
    n(1929, 'Thomas Mann', 'টমাস মান', 'Germany', '1875–1955', 'Won the prize for Buddenbrooks.', [w('Buddenbrooks, Volume 1', 'বুডেনব্রুকস', { pg: 72961 }, 'The decline of a merchant family over four generations.', 'buddenbrooks_bp_2204_librivox'), w('Buddenbrooks, Volume 2', 'বুডেনব্রুকস, দ্বিতীয় খণ্ড', { pg: 72962 })]),
    n(1930, 'Sinclair Lewis', 'সিনক্লেয়ার লুইস', 'USA', '1885–1951', 'The first American literature laureate.', [w('Main Street', 'মেইন স্ট্রিট', { pg: 543 }, '', 'main_street_0707_librivox'), w('Babbitt', 'ব্যাবিট', { pg: 1156 }, '', 'babbitt_0903_librivox'), w('Arrowsmith', 'অ্যারোস্মিথ', { pg: 70875 })]),
    n(1932, 'John Galsworthy', 'জন গলসওয়ার্দি', 'Britain', '1867–1933', 'Won the prize for The Forsyte Saga.', [w('The Forsyte Saga', 'দ্য ফরসাইট সাগা', { pg: 4397 }, 'Three generations of a wealthy London family.', 'man_property_librivox')]),
    n(1933, 'Ivan Bunin', 'ইভান বুনিন', 'Russia', '1870–1953', 'The first Russian literature laureate.', [w('The Village', 'দ্য ভিলেজ', { pg: 59981 }, 'Russian peasant life before the revolution.')]),
    n(1934, 'Luigi Pirandello', 'লুইজি পিরানদেল্লো', 'Italy', '1867–1936', 'The playwright of identity and illusion.', [w('Three Plays', 'তিনটি নাটক', { pg: 42148 }, 'Including Six Characters in Search of an Author.')]),
    n(1936, "Eugene O'Neill", 'ইউজিন ও\'নিল', 'USA', '1888–1953', 'Father of American drama.', [w('Beyond the Horizon', 'বিয়ন্ড দ্য হরাইজন', { pg: 58569 }, 'His first Pulitzer play.'), w('Anna Christie', 'অ্যানা ক্রিস্টি', { pg: 4025 }), w('The Hairy Ape', 'দ্য হেয়ারি এপ', { pg: 4015 })]),
    n(1946, 'Hermann Hesse', 'হেরমান হেসে', 'Germany, Switzerland', '1877–1962', 'Novelist of the inner journey.', [w('Siddhartha', 'সিদ্ধার্থ', { pg: 2500 }, 'A young man\'s search for meaning.', 'siddhartha_ap_librivox')], 'Siddhartha audiobook'),
    n(1948, 'T. S. Eliot', 'টি এস এলিয়ট', 'Britain, USA', '1888–1965', 'The poet who changed modern poetry.', [w('The Waste Land', 'দ্য ওয়েস্ট ল্যান্ড', { pg: 1321 }, '', 'waste_land_librivox'), w('Prufrock and Other Observations', 'প্রুফ্রক', { pg: 1459 }), w('Ash-Wednesday', 'অ্যাশ-ওয়েন্সডে', { pg: 78023 })]),
    n(1949, 'William Faulkner', 'উইলিয়াম ফকনার', 'USA', '1897–1962', 'The novelist of the American South.', [w('The Sound and the Fury', 'দ্য সাউন্ড অ্যান্ড দ্য ফিউরি', { pg: 75170 })]),
    n(1954, 'Ernest Hemingway', 'আর্নেস্ট হেমিংওয়ে', 'USA', '1899–1961', 'Master of the short, clear sentence.', [w('A Farewell to Arms', 'আ ফেয়ারওয়েল টু আর্মস', { pg: 75201 }, 'Love and war in Italy.'), w('In Our Time', 'ইন আওয়ার টাইম', { pg: 61085 }, 'His first book of stories.')]),
  ],
};

// Mind & Self: the classics of psychology, character and self-development, arranged by what a reader needs.
const m = (t, bn, by, src, why, ab = '') => ({ t, bn, by, ...src, why, ab });
export const MIND = {
  path: '/mind-and-self/',
  eyebrow: 'NIMONAS LIBRARY · MIND & SELF',
  h1: 'Mind & Self: books that change how you think and live',
  bn: 'মন ও আত্মউন্নয়ন: যে বই বদলে দেয় চিন্তা ও জীবন',
  title: 'Mind & Self: free psychology and self-development classics | মন ও আত্মউন্নয়ন | NIMONAS LIBRARY',
  desc: "Free self-development and psychology classics: Ghazali's Alchemy of Happiness, Marcus Aurelius, As a Man Thinketh, Self-Help, How to Live on 24 Hours a Day, William James, Dale Carnegie's Art of Public Speaking, The Art of War, and more, with audiobooks.",
  lead: 'The books people return to for a lifetime: on calm, courage, habits, focus, memory and purpose. Choose what you need today.',
  leadBn: 'শান্তি, সাহস, অভ্যাস, মনোযোগ, স্মৃতি আর জীবনের উদ্দেশ্য: আজ আপনার যা দরকার, সেখান থেকে শুরু করুন।',
  notice: '<b>How to read these.</b> Read one short chapter a day and try one idea before the next. Research on habits shows that small, repeated steps change us more than big plans. <span lang="bn">প্রতিদিন একটি ছোট অধ্যায়, আর একটি ধারণা কাজে লাগান: ছোট অভ্যাসই বড় পরিবর্তন আনে।</span>',
  needs: [
    ['calm', '🌿', 'Calm & peace', 'মনের শান্তি'],
    ['heart', '🤲', 'A purer heart', 'আত্মশুদ্ধি'],
    ['discipline', '⛰️', 'Willpower & habits', 'ইচ্ছাশক্তি ও অভ্যাস'],
    ['time', '⏳', 'Focus & time', 'মনোযোগ ও সময়'],
    ['mind', '🧠', 'Understand the mind', 'মনকে বোঝা'],
    ['success', '🚀', 'Work & success', 'কাজ ও সাফল্য'],
  ],
  sections: [
    { id: 'calm', h: 'Calm & peace of mind', bn: 'মনের শান্তি', about: 'For anxious days: what is in your control, and what is not.', aboutBn: 'দুশ্চিন্তার দিনে: কী আপনার হাতে, কী নয়।', yt: 'Meditations Marcus Aurelius audiobook',
      items: [
        m('As a Man Thinketh', 'মানুষ যেমন ভাবে', 'James Allen', { pg: 4507 }, 'Your thoughts shape your life: a book of 40 minutes that people keep for 40 years.', 'as_a_man_thinketh_mc_librivox'),
        m('Meditations', 'মেডিটেশনস: আত্মচিন্তা', 'Marcus Aurelius', { pg: 2680 }, "An emperor's private notes on staying calm and good.", 'meditations_0708_librivox'),
        m('On the Shortness of Life and other dialogues', 'জীবনের সংক্ষিপ্ততা', 'Seneca', { pg: 64576 }, 'Life is long enough, if you know how to use it.', 'of_the_shortness_of_life_1102_librivox'),
        m('The Golden Sayings of Epictetus', 'এপিকটেটাসের স্বর্ণবাণী', 'Epictetus', { pg: 871 }, 'A freed slave teaches inner freedom.'),
        m('The Way of Peace', 'শান্তির পথ', 'James Allen', { pg: 10740 }, '', 'the_way_of_peace_0901_librivox'),
      ] },
    { id: 'heart', h: 'A purer heart', bn: 'আত্মশুদ্ধি', about: 'The inner work: knowing yourself, and knowing your Lord.', aboutBn: 'নিজেকে চেনা, রবকে চেনা: ভেতরের কাজ।', yt: 'Imam Ghazali Alchemy of Happiness audiobook English',
      items: [
        m('The Alchemy of Happiness', 'কিমিয়ায়ে সাআদাত', 'Imam al-Ghazali', { ia: 'alchemyofhappine00algh' }, 'The classic of self-knowledge and self-purification.'),
        m('The Confessions (Deliverance from Error)', 'ভ্রান্তি থেকে মুক্তি', 'Imam al-Ghazali', { pg: 58977 }, 'How a great mind found certainty.', 'confessionsalghazali_1610_librivox'),
        m('The Gulistan', 'গুলিস্তাঁ', 'Sheikh Saadi', { ia: 'gulistanorrosega00sadiuoft' }, 'Manners, patience and kindness in short stories.'),
        m('The Secrets of the Self', 'আসরারে খুদি', 'Allama Iqbal', { pg: 57317 }, 'Wake up the self, and rise.'),
      ] },
    { id: 'discipline', h: 'Willpower & habits', bn: 'ইচ্ছাশক্তি ও অভ্যাস', about: 'Character is built one small choice at a time.', aboutBn: 'চরিত্র গড়ে ওঠে প্রতিদিনের ছোট ছোট সিদ্ধান্তে।', yt: 'Self Help Samuel Smiles audiobook',
      items: [
        m('Self-Help', 'সেলফ-হেল্প: নিজেকে সাহায্য', 'Samuel Smiles', { pg: 935 }, 'The original self-help book: true stories of perseverance.', 'selfhelp_2012_librivox'),
        m('Character', 'চরিত্র', 'Samuel Smiles', { pg: 2541 }, '', 'character_2007_librivox'),
        m('An Iron Will', 'লৌহ-ইচ্ছা', 'Orison Swett Marden', { pg: 13160 }, 'Short and fiery: how to train the will.'),
        m('The Autobiography of Benjamin Franklin', 'বেঞ্জামিন ফ্রাঙ্কলিনের আত্মজীবনী', 'Benjamin Franklin', { pg: 148 }, 'His famous plan of 13 virtues, tracked every day.', 'franklin_autobio_gg_librivox'),
        m('Talks to Teachers on Psychology', 'মনোবিজ্ঞান বিষয়ে শিক্ষকদের প্রতি', 'William James', { pg: 16287 }, 'Includes his classic chapter on habit.'),
      ] },
    { id: 'time', h: 'Focus & time', bn: 'মনোযোগ ও সময়', about: 'You have 24 hours, like everyone. Here is how to use them.', aboutBn: 'সবারই ২৪ ঘণ্টা। কীভাবে কাজে লাগাবেন।', yt: 'How to Live on 24 Hours a Day audiobook',
      items: [
        m('How to Live on 24 Hours a Day', 'দিনে ২৪ ঘণ্টায় কীভাবে বাঁচবেন', 'Arnold Bennett', { pg: 2274 }, 'The first and still the best book on time.', 'twenty-four_hours_a_day_librivox'),
        m('The Human Machine', 'মানুষ-যন্ত্র', 'Arnold Bennett', { pg: 12811 }, 'How to run your own mind.', 'humanmachine_rg_librivox'),
        m('Mental Efficiency', 'মানসিক দক্ষতা', 'Arnold Bennett', { pg: 23347 }, '', 'mental_efficiency_rg_librivox'),
        m('Memory: How to Develop, Train and Use It', 'স্মৃতিশক্তি বাড়ানোর উপায়', 'W. W. Atkinson', { pg: 41478 }, 'Practical methods for remembering more.', 'memory_rm_librivox'),
        m('How We Think', 'আমরা কীভাবে ভাবি', 'John Dewey', { pg: 37423 }, 'The classic on clear thinking and learning.'),
      ] },
    { id: 'mind', h: 'Understand the mind', bn: 'মনকে বোঝা', about: 'The founders of psychology on how we feel, decide and believe.', aboutBn: 'মনোবিজ্ঞানের পথিকৃৎদের চোখে: আমরা কীভাবে অনুভব করি, সিদ্ধান্ত নিই, বিশ্বাস করি।', yt: 'William James psychology audiobook',
      items: [
        m('The Principles of Psychology, Volume 1', 'মনোবিজ্ঞানের মূলনীতি', 'William James', { pg: 57628 }, 'The founding book of modern psychology.'),
        m('The Varieties of Religious Experience', 'ধর্মীয় অভিজ্ঞতার বৈচিত্র্য', 'William James', { pg: 621 }, 'A psychologist takes faith and prayer seriously.', 'religious_experience_1008_librivox'),
        m('The Crowd: A Study of the Popular Mind', 'জনতার মনস্তত্ত্ব', 'Gustave Le Bon', { pg: 445 }, 'Why people act differently in a crowd.'),
        m('A Compendium on the Soul', 'আত্মা বিষয়ক গ্রন্থ', 'Ibn Sina', { pg: 58186 }, 'A thousand years before modern psychology.'),
        m('The Wisdom of Life', 'জীবনের প্রজ্ঞা', 'Schopenhauer', { pg: 10741 }, 'On what makes us happy: who we are, what we have, how others see us.'),
      ] },
    { id: 'success', h: 'Work & success', bn: 'কাজ ও সাফল্য', about: 'Opportunity, courage to speak, and strategy.', aboutBn: 'সুযোগ, কথা বলার সাহস আর কৌশল।', yt: 'Acres of Diamonds audiobook',
      items: [
        m('Acres of Diamonds', 'হীরার খনি', 'Russell Conwell', { pg: 368 }, 'The opportunity you seek may be under your feet.', 'acres_of_diamonds_1008_librivox'),
        m('The Art of Public Speaking', 'বক্তৃতার কৌশল', 'Dale Carnegie & J. B. Esenwein', { pg: 16317 }, "Dale Carnegie's first book, 1915.", 'art_public_speaking_1101_librivox'),
        m('Pushing to the Front', 'এগিয়ে চলো', 'Orison Swett Marden', { pg: 21291 }, ''),
        m('The Art of War', 'যুদ্ধের কৌশল', 'Sun Tzu', { pg: 132 }, 'Strategy for any contest, 2,500 years old.', 'art_of_war_librivox'),
        m('A Message to Garcia', 'গার্সিয়ার কাছে বার্তা', 'Elbert Hubbard', { pg: 17195 }, 'A ten-minute essay on taking responsibility.'),
      ] },
  ],
};


// World literature in translation: the famous novels, stories, plays and poems of other languages.
// Same rule as above. A translation published before 1900 counts as free even when the translator's death
// year is not recorded (the translator would have had to live 65 years after it).
const a = (id, h, bn, life, about, items, yt = '') => ({ id, h, bn, life, about, items, yt });
export const WORLD = {
  path: '/world-literature/',
  eyebrow: 'NIMONAS LIBRARY · WORLD LITERATURE IN TRANSLATION',
  h1: 'Tolstoy, Dostoevsky, Hugo and the great writers of the world',
  bn: 'তলস্তয়, দস্তয়েভস্কি, হুগো: বিশ্বসাহিত্যের শ্রেষ্ঠ বই, ইংরেজি অনুবাদে',
  title: 'World literature free: Tolstoy, Dostoevsky, Kafka, Orwell, Chekhov, Hugo, Dumas, Homer | বিশ্বসাহিত্য | NIMONAS LIBRARY',
  desc: 'Read free and listen: War and Peace, Anna Karenina, Crime and Punishment, The Brothers Karamazov, Les Misérables, The Count of Monte Cristo, Don Quixote, the Iliad and Odyssey, Chekhov, Turgenev, Pushkin, Gogol, Kafka\'s Metamorphosis, Orwell\'s Animal Farm, Verne, Goethe, Ibsen and more.',
  lead: 'The novels, stories, plays and poems that the whole world reads, in the classic English translations that are free for everyone. Most of them you can also listen to.',
  leadBn: 'রুশ, ফরাসি, স্প্যানিশ, জার্মান, গ্রিক ও আরবি সাহিত্যের অমর বই: পড়ুন বা শুনুন, বিনামূল্যে।',
  notice: '<b>Why Constance Garnett, Aylmer Maude and Isabel Hapgood?</b> Their translations made these books famous in English, and because the translators died long ago, they are free in Bangladesh, India and the USA. Newer translations (Pevear and Volokhonsky, the Muirs\' Kafka) are still under copyright, so we do not link them; Kafka is here in translations their translators shared free. <span lang="bn">পুরোনো, কপিরাইটমুক্ত অনুবাদগুলোই এখানে; নতুন অনুবাদ কপিরাইটের আওতায়।</span>',
  sections: [
    a('tolstoy', 'Leo Tolstoy', 'লিও তলস্তয়', 'Russia · 1828–1910', 'Called the greatest novelist of all. Late in life he wrote simple moral tales for ordinary people.', [
      w('War and Peace', 'যুদ্ধ ও শান্তি', { pg: 2600 }, 'Five families through Napoleon\'s invasion of Russia. Maude translation.', 'war_and_peace_01_librivox'),
      w('Anna Karenina', 'আনা কারেনিনা', { pg: 1399 }, '"All happy families are alike…" Garnett translation.', 'annakarenina_mas_1202_librivox'),
      w('Resurrection', 'রেজারেকশন: পুনরুত্থান', { pg: 1938 }, 'A nobleman tries to atone for a wrong he did.'),
      w('What Men Live By, and Other Tales', 'মানুষ কী নিয়ে বাঁচে', { pg: 6157 }, 'Short moral stories, perfect for young readers.', 'what_men_live_by_librivox'),
      w('Master and Man', 'মালিক ও ভৃত্য', { pg: 986 }, 'A blizzard, a merchant and his servant.'),
      w('The Cossacks', 'কসাক', { pg: 4761 }, 'Life in the Caucasus.'),
      w('Childhood', 'শৈশব', { pg: 2142 }, 'His first book.', 'childhood_english_librivox'),
    ], 'Tolstoy audiobook'),
    a('dostoevsky', 'Fyodor Dostoevsky', 'ফিওদর দস্তয়েভস্কি', 'Russia · 1821–1881', 'The novelist of the human soul: guilt, faith, freedom and love. Psychologists still study his characters.', [
      w('Crime and Punishment', 'অপরাধ ও শাস্তি', { pg: 2554 }, 'A student commits a murder and cannot escape his conscience.', 'crime_and_punishment_0902_librivox'),
      w('The Brothers Karamazov', 'কারামাজভ ভাইয়েরা', { pg: 28054 }, 'Three brothers, a murdered father, and the question of God.', 'brothers_karamazov_1002_librivox'),
      w('The Idiot', 'দ্য ইডিয়ট', { ia: 'in.ernet.dli.2015.549420' }, 'A truly good man in a cruel world. Constance Garnett, 1913.', 'idiot_mg_librivox'),
      w('Notes from the Underground', 'পাতালঘরের কথা', { pg: 600 }, 'The first existential novel.', 'notes_from_the_underground'),
      w('The Possessed (Demons)', 'দ্য পজেসড', { pg: 8117 }, ''),
      w('White Nights, and Other Stories', 'শ্বেত রাত্রি', { pg: 36034 }, 'A lonely dreamer in St Petersburg.'),
      w('Poor Folk', 'দরিদ্র মানুষ', { pg: 2302 }, 'His first novel, in letters.'),
      w('The Gambler', 'জুয়াড়ি', { pg: 2197 }, 'Written in 26 days.', 'gambler_1011_librivox'),
    ], 'Dostoevsky audiobook'),
    a('russians', 'Chekhov, Turgenev, Pushkin, Gogol and Gorky', 'চেখভ, তুর্গেনেভ, পুশকিন, গোগোল ও গোর্কি', 'Russia', 'The golden age of Russian literature.', [
      w('The Lady with the Dog, and Other Stories (Chekhov)', 'কুকুর হাতে মহিলা: চেখভের গল্প', { pg: 13415 }, 'The master of the short story.'),
      w('The Darling, and Other Stories (Chekhov)', 'ডার্লিং: চেখভের গল্প', { pg: 13416 }, ''),
      w('Uncle Vanya (Chekhov)', 'আঙ্কল ভানিয়া', { pg: 1756 }, ''),
      w('Fathers and Sons (Turgenev)', 'পিতা ও পুত্র', { pg: 47935 }, 'The old generation and the new.'),
      w("A Sportsman's Sketches (Turgenev)", 'শিকারির খাতা', { pg: 8597 }, 'The book that helped end serfdom.'),
      w('First Love (Turgenev)', 'প্রথম প্রেম', { pg: 56878 }, '', 'first_love_mg_librivox'),
      w('Eugene Onegin (Pushkin)', 'ইয়েভগেনি ওনেগিন', { pg: 23997 }, "Russia's national novel in verse."),
      w('The Queen of Spades, and Other Stories (Pushkin)', 'ইস্কাপনের বিবি', { pg: 55024 }, ''),
      w('Taras Bulba, and Other Tales (Gogol)', 'তারাস বুলবা', { pg: 1197 }, ''),
      w('The Inspector-General (Gogol)', 'ইন্সপেক্টর জেনারেল', { pg: 3735 }, 'The funniest play in Russian.'),
      w('Mother (Gorky)', 'মা', { pg: 3783 }, 'A simple woman awakens: read across Bengal in translation.'),
    ], 'Chekhov short stories audiobook'),
    a('french', 'Hugo, Dumas, Verne, Balzac, Flaubert and Zola', 'হুগো, দ্যুমা, ভের্ন, বালজাক, ফ্লোবের ও জোলা', 'France', 'Adventure, justice and the human heart, from the great French novelists.', [
      w('Les Misérables (Hugo)', 'লে মিজারেবল', { pg: 135 }, 'Jean Valjean, mercy and justice: one of the greatest novels ever.', 'les_mis_vol01_0810_librivox'),
      w('Notre-Dame de Paris (Hugo)', 'নটর ডেমের কুঁজো', { pg: 2610 }, '', 'hunchback_notre_dame_mn_libriox'),
      w('Toilers of the Sea (Hugo)', 'সমুদ্রের শ্রমিক', { pg: 32338 }, ''),
      w('The Count of Monte Cristo (Dumas)', 'কাউন্ট অব মন্টে ক্রিস্টো', { pg: 1184 }, 'Betrayal, prison, escape and revenge.', 'count_monte_cristo_0711_librivox'),
      w('The Three Musketeers (Dumas)', 'থ্রি মাস্কেটিয়ার্স', { pg: 1257 }, '"All for one, one for all."', 'three_musketeers_0712_librivox'),
      w('The Man in the Iron Mask (Dumas)', 'লৌহমুখোশধারী', { pg: 2759 }, '', 'man_iron_mask_ms_librivox'),
      w('Around the World in Eighty Days (Verne)', 'আশি দিনে বিশ্বভ্রমণ', { pg: 103 }, '', 'around_world_80_days_mfs_librivox'),
      w('Twenty Thousand Leagues under the Sea (Verne)', 'সমুদ্রের তলায় বিশ হাজার লিগ', { pg: 164 }, 'Captain Nemo and the Nautilus.', '20000_leagues_under_the_seas_librivox'),
      w('The Mysterious Island (Verne)', 'রহস্যময় দ্বীপ', { pg: 1268 }, '', 'mysterious_island_ms_librivox'),
      w('A Journey to the Centre of the Earth (Verne)', 'পৃথিবীর কেন্দ্রে যাত্রা', { pg: 18857 }, '', 'journey_verne_librivox'),
      w('Father Goriot (Balzac)', 'ফাদার গোরিও', { pg: 1237 }, 'A father who gives everything to his daughters.'),
      w('Madame Bovary (Flaubert)', 'মাদাম বোভারি', { pg: 2413 }, 'The novel that changed how novels are written.', 'madame_bovary_0809_librivox'),
      w('Germinal (Zola)', 'জার্মিনাল', { pg: 56528 }, 'Coal miners rise up.'),
    ], 'Les Miserables audiobook'),
    a('ancients', 'Homer, Cervantes, Goethe and the epics', 'হোমার, সার্ভান্তেস, গ্যেটে ও মহাকাব্য', 'Greece, Spain, Germany, Arabia', 'The oldest and widest-read stories of all.', [
      w('The Iliad (Homer)', 'ইলিয়াড', { pg: 2199 }, 'The war at Troy. Butler translation.', 'illiad_0801_librivox3'),
      w('The Odyssey (Homer)', 'ওডিসি', { pg: 1727 }, 'Ten years to come home.', 'odyssey_butler_librivox'),
      w('Don Quixote (Cervantes)', 'ডন কিহোতে', { pg: 996 }, 'The knight who tilts at windmills: called the first modern novel.', 'don_quixote_vol1_librivox'),
      w('Faust, Part 1 (Goethe)', 'ফাউস্ট', { pg: 14591 }, "Germany's greatest poem: a scholar's hunger for knowledge."),
      w('The Sorrows of Young Werther (Goethe)', 'তরুণ ভের্টারের দুঃখ', { pg: 2527 }, ''),
      w('The Thousand and One Nights (Lane)', 'আলিফ লায়লা: আরব্য রজনী', { pg: 34206 }, 'Sindbad, Aladdin, Ali Baba and Shahrazad.', 'arabian_nights_01_0806'),
      w('The Poems of Heine', 'হাইনের কবিতা', { pg: 52882 }, 'The great German lyric poet.'),
    ], 'Iliad Odyssey audiobook'),
    a('kafka', 'Franz Kafka', 'ফ্রানৎস কাফকা', 'Prague · 1883–1924', 'The writer of anxiety and alienation in the modern world. The English translations here are by David Wyllie, who gave them to Project Gutenberg to share free, and the audiobook uses Ian Johnston\'s translation, also shared free.', [
      w('Metamorphosis', 'মেটামরফসিস: রূপান্তর', { pg: 5200 }, 'Gregor Samsa wakes up as a giant insect: the most famous story of the 20th century.', 'metamorphosis_librivox'),
      w('The Trial', 'দ্য ট্রায়াল: বিচার', { pg: 7849 }, 'A man is arrested and never told his crime.'),
    ], 'Kafka Metamorphosis audiobook'),
    a('orwell', 'George Orwell', 'জর্জ অরওয়েল', 'Born in Motihari, India · 1903–1950', 'Animal Farm and Nineteen Eighty-Four made him the most famous political writer of the 20th century. He died in 1950, so his books are public domain in Bangladesh and India (and Canada and Australia), though not yet in the USA. They open as scans at the Internet Archive\'s Digital Library of India.', [
      w('Animal Farm', 'অ্যানিমেল ফার্ম: পশুখামার', { ia: 'in.ernet.dli.2015.514280' }, '"All animals are equal, but some animals are more equal than others." 1946 edition.'),
      w('Down and Out in Paris and London', 'প্যারিস ও লন্ডনের নিঃস্ব জীবন', { ia: 'in.ernet.dli.2015.208078' }, 'His first book: living among the poorest. 1933.'),
      w('Homage to Catalonia', 'হোমেজ টু কাতালোনিয়া', { ia: 'in.ernet.dli.2015.458449' }, 'His own fight in the Spanish Civil War. 1938.'),
      w('Coming Up for Air', 'কামিং আপ ফর এয়ার', { ia: 'in.ernet.dli.2015.449116' }, 'A man looks back at a vanished England. 1939.'),
      w('Inside the Whale, and Other Essays', 'ইনসাইড দ্য হোয়েল: প্রবন্ধ', { ia: 'in.ernet.dli.2015.90853' }, 'His great essays on writers and politics. 1940.'),
    ], 'George Orwell Animal Farm audiobook'),
    a('north', 'Ibsen, Andersen, the Grimms and Proust', 'ইবসেন, অ্যান্ডারসেন, গ্রিম ভাইয়েরা ও প্রুস্ত', 'Norway, Denmark, Germany, France', 'Plays, fairy tales and memory.', [
      w("A Doll's House (Ibsen)", 'পুতুলের সংসার', { pg: 2542 }, 'The play that shook the world in 1879.', 'dolls_house_0812_librivox'),
      w('Hedda Gabler (Ibsen)', 'হেডা গ্যাবলার', { pg: 4093 }, ''),
      w("Andersen's Fairy Tales", 'অ্যান্ডারসেনের রূপকথা', { pg: 1597 }, 'The Ugly Duckling, The Little Match Girl…', 'andersensfairy_1307_librivox'),
      w("Grimms' Fairy Tales", 'গ্রিম ভাইদের রূপকথা', { pg: 2591 }, 'Cinderella, Snow White, Hansel and Gretel…', 'grimms_english_librivox'),
      w("Swann's Way (Proust)", 'সোয়ানের পথে', { pg: 7178 }, 'The famous madeleine, and the power of memory.'),
    ], ''),
  ],
};

export const GREAT_MINDS = [SUFI_MASTERS, WORLD, NOBEL, MIND];
