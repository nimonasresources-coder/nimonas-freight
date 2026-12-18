// Articles & Essays (প্রবন্ধ ও নিবন্ধ): famous, knowledge-rich short works and essay collections, by topic.
// Copyright rules (the same as /world-classics/):
//   - English: Project Gutenberg texts whose authors (and translators) died before 1955, so they are public
//     domain in the US, Bangladesh (life + 60) and most life + 70 countries.
//   - Bangla: Bangla Wikisource texts, which accepts only public-domain or freely licensed works; every writer
//     listed died in 1965 or earlier.
//   - Practical trade, shipping and L/C lessons: NIMONAS's own free lessons at nimonas.net (our own work), and
//     official free publications (UNCTAD, WTO, ICC, IMO, World Bank, OpenStax...) as links to the publisher.
// The build checks that every Gutenberg number and Bangla slug is in the catalogue, and fails if one is not.
// E(pg, en, bn): English text; en = why read it, bn = the same in Bangla.
// B(slug, bn, en): Bangla text from Bangla Wikisource (slug without the "bn/" prefix).
const E = (pg, en, bn) => ({ pg, en, bn });
const B = (slug, bn, en) => ({ slug, bn, en });

export const ARTICLE_SHELVES = [
  {
    key: 'business', en: 'Business, money & success', bn: 'ব্যবসা, অর্থ ও সাফল্য',
    blurb: 'Short classics on earning honestly, saving, selling, managing and keeping your word: the advice merchants have passed on for 250 years.',
    blurbBn: 'সৎ উপার্জন, সঞ্চয়, বিক্রি, ব্যবস্থাপনা ও কথা রাখার উপর ছোট ছোট ক্লাসিক: আড়াইশো বছর ধরে ব্যবসায়ীরা যে পরামর্শ দিয়ে এসেছেন।',
    en_items: [
      E(43855, 'Benjamin Franklin\'s famous speech on industry, thrift and avoiding debt, in under 20 pages.', 'পরিশ্রম, মিতব্যয় আর ঋণ এড়ানো নিয়ে বেঞ্জামিন ফ্র্যাংকলিনের বিখ্যাত ছোট লেখা।'),
      E(8581, 'P. T. Barnum\'s rules for making and keeping money: choose the right work, avoid debt, advertise honestly.', 'টাকা উপার্জন ও ধরে রাখার নিয়ম: সঠিক কাজ বেছে নেওয়া, ঋণ এড়ানো, সৎভাবে প্রচার।'),
      E(368, 'Russell Conwell\'s lecture, given over 6,000 times: opportunity is usually where you already are.', 'সুযোগ প্রায়ই নিজের হাতের কাছেই থাকে: ৬০০০ বারের বেশি দেওয়া এক বিখ্যাত বক্তৃতা।'),
      E(17195, 'Elbert Hubbard\'s one-page essay on taking responsibility and finishing the job without excuses.', 'দায়িত্ব নিয়ে, অজুহাত ছাড়া কাজ শেষ করার উপর এক পাতার বিখ্যাত প্রবন্ধ।'),
      E(21959, 'Letters of a Chicago meat-packer to his son: humorous, practical lessons on work, character and trade.', 'এক ব্যবসায়ী বাবার ছেলেকে লেখা চিঠি: কাজ, চরিত্র ও বাণিজ্য নিয়ে মজার ও কাজের শিক্ষা।'),
      E(14418, 'Samuel Smiles on saving, avoiding waste and living within your means.', 'সঞ্চয়, অপচয় না করা আর আয়ের মধ্যে চলার উপর স্যামুয়েল স্মাইলস।'),
      E(2274, 'Arnold Bennett\'s classic on using your time well: the first book on time management.', 'সময়ের সঠিক ব্যবহার নিয়ে আর্নল্ড বেনেটের ক্লাসিক: সময় ব্যবস্থাপনার প্রথম বই।'),
      E(6435, 'F. W. Taylor\'s 1911 book that started modern management and productivity studies.', '১৯১১ সালের যে বই থেকে আধুনিক ব্যবস্থাপনা ও উৎপাদনশীলতার পড়াশোনা শুরু।'),
      E(41510, 'An early, clear guide to the psychology of selling and dealing with customers.', 'বিক্রয় ও ক্রেতার সাথে আচরণের মনস্তত্ত্ব নিয়ে পুরোনো কিন্তু পরিষ্কার একটি গাইড।'),
      E(23025, 'Courtesy at work: letters, meetings, the telephone, dealing with clients (1922).', 'কাজের জায়গায় ভদ্রতা: চিঠি, মিটিং, টেলিফোন, ক্লায়েন্টের সাথে ব্যবহার (১৯২২)।'),
      E(34463, 'A 1908 guide to investing: risk, safety, income and how to judge an investment.', 'বিনিয়োগের ঝুঁকি, নিরাপত্তা ও আয় যাচাই করার উপর ১৯০৮ সালের একটি গাইড।'),
      E(21291, 'Orison Swett Marden on perseverance and building a career from nothing.', 'অধ্যবসায় আর শূন্য থেকে ক্যারিয়ার গড়ার উপর ওরিসন সুইট মার্ডেন।'),
      E(20203, 'Franklin\'s autobiography: from printer\'s apprentice to businessman, scientist and statesman.', 'ছাপাখানার শিক্ষানবিশ থেকে ব্যবসায়ী, বিজ্ঞানী ও রাষ্ট্রনায়ক: ফ্র্যাংকলিনের আত্মজীবনী।'),
      E(4507, 'James Allen\'s short book on how our thoughts shape our character and our work.', 'আমাদের চিন্তা কীভাবে চরিত্র ও কাজ গড়ে তোলে: জেমস অ্যালেনের ছোট বই।'),
    ],
    bn_items: [
      B('artha-byabahar-q141401844', 'টাকা-পয়সার সঠিক ব্যবহার ও মিতব্যয় নিয়ে উনিশ শতকের বাংলা বই।', 'A 19th-century Bangla book on using money wisely and thrift.'),
      B('prathamik-byabasa-shiksha-q117750228', 'ব্যবসা শুরু করার প্রাথমিক পাঠ, বাংলায়।', 'First lessons in business, in Bangla.'),
      B('mokamer-banijyatattba-q117750234', 'বাজার ও মোকামের বাণিজ্যের নিয়মকানুন।', 'How wholesale markets (mokam) and trading work.'),
      B('byabasaj-i-q118556259', 'একজন সফল ব্যবসায়ীর গুণ ও পথ।', 'The qualities and path of a successful trader.'),
      B('byabasaj-e-bangali-q118557592', 'বাঙালি কেন ব্যবসায় পিছিয়ে, আর কীভাবে এগোবে।', 'Why Bengalis lagged in business, and how to catch up.'),
    ],
  },
  {
    key: 'economics', en: 'Economics & international trade', bn: 'অর্থনীতি ও আন্তর্জাতিক বাণিজ্য',
    blurb: 'The founding books of economics and free trade, money and banking, and the history of the great trade routes.',
    blurbBn: 'অর্থনীতি ও মুক্ত বাণিজ্যের ভিত্তি-গ্রন্থ, অর্থ ও ব্যাংকিং, আর বড় বড় বাণিজ্যপথের ইতিহাস।',
    en_items: [
      E(3300, 'Adam Smith\'s Wealth of Nations (1776): division of labour, markets, money and free trade.', 'অ্যাডাম স্মিথের "ওয়েলথ অব নেশনস" (১৭৭৬): শ্রমবিভাগ, বাজার, অর্থ ও মুক্ত বাণিজ্য।'),
      E(67363, 'Smith\'s first book: the moral side of trade, sympathy and fair dealing.', 'স্মিথের প্রথম বই: বাণিজ্যের নৈতিক দিক, সহমর্মিতা ও ন্যায্য লেনদেন।'),
      E(30107, 'J. S. Mill\'s textbook of economics, used in universities for fifty years.', 'জন স্টুয়ার্ট মিলের অর্থনীতির পাঠ্যবই, পঞ্চাশ বছর বিশ্ববিদ্যালয়ে পড়ানো হয়েছে।'),
      E(44800, 'Frédéric Bastiat\'s short, sharp essay on law, property and justice.', 'আইন, সম্পত্তি ও ন্যায়বিচার নিয়ে ফ্রেদেরিক বাস্তিয়ার ছোট ও তীক্ষ্ণ প্রবন্ধ।'),
      E(15962, 'Bastiat\'s essays, including "What is seen and what is not seen", the classic on hidden costs.', 'বাস্তিয়ার প্রবন্ধ, "যা দেখা যায় আর যা দেখা যায় না" সহ: লুকানো খরচের ক্লাসিক।'),
      E(44145, 'Bastiat\'s witty attacks on tariffs and protectionism, including the Candlemakers\' Petition.', 'শুল্ক ও সংরক্ষণবাদের বিরুদ্ধে বাস্তিয়ার রসাত্মক যুক্তি, "মোমবাতি নির্মাতাদের আবেদন" সহ।'),
      E(4359, 'Walter Bagehot on how the London money market and central banking work.', 'লন্ডনের অর্থবাজার ও কেন্দ্রীয় ব্যাংক কীভাবে কাজ করে: ওয়াল্টার বেজহট।'),
      E(4239, 'Malthus on population, food and resources: one of the most debated books in economics.', 'জনসংখ্যা, খাদ্য ও সম্পদ নিয়ে ম্যালথাস: অর্থনীতির সবচেয়ে আলোচিত বইগুলোর একটি।'),
      E(15776, 'Keynes on the economics of the 1919 peace treaty and the danger of ruinous debts.', '১৯১৯ সালের শান্তিচুক্তির অর্থনীতি ও সর্বনাশা ঋণের বিপদ নিয়ে কেইনস।'),
      E(6949, 'How printing money led to runaway inflation in revolutionary France.', 'টাকা ছাপিয়ে কীভাবে বিপ্লবী ফ্রান্সে লাগামছাড়া মুদ্রাস্ফীতি হয়েছিল।'),
      E(50860, 'The Ottoman Turks and the spice routes between Asia and Europe.', 'উসমানীয় তুর্কি এবং এশিয়া-ইউরোপের মসলা বাণিজ্যপথ।'),
      E(59763, 'Ida Tarbell\'s history of American tariffs and who gained and lost from them.', 'আমেরিকার শুল্কনীতির ইতিহাস, আর তাতে কে লাভবান আর কে ক্ষতিগ্রস্ত।'),
    ],
    bn_items: [
      B('ekaler-dhanadoulat-o-arthashastra-q130477269', 'বিনয়কুমার সরকারের আধুনিক অর্থনীতি ও সম্পদের আলোচনা।', 'Benoy Kumar Sarkar on modern wealth and economics.'),
      B('jubak-bangalar-arthashastra-q110080555', 'তরুণ বাঙালির জন্য অর্থশাস্ত্র: শিল্প, বাণিজ্য ও উন্নয়ন।', 'Economics for young Bengal: industry, trade and development.'),
      B('arthaniti-q133282110', 'যোগীন্দ্রনাথ সমাদ্দারের অর্থনীতির সহজ পাঠ।', 'An introduction to economics in Bangla.'),
      B('arthaniti-o-arthabyabahar-q106828799', 'অর্থনীতির মূল কথা আর টাকা ব্যবহারের নিয়ম।', 'The basics of economics and the use of money.'),
      B('dhan-bijnan-q137204383', 'সম্পদ কীভাবে তৈরি ও বণ্টন হয়: ধনবিজ্ঞানের পাঠ।', 'How wealth is made and shared: a primer of political economy.'),
      B('arthashastra-pratham-kalpa-q133282129', 'কৌটিল্যের প্রাচীন অর্থশাস্ত্রের বাংলা অনুবাদ।', 'A Bangla translation of Kautilya\'s ancient Arthashastra.'),
      B('arthanoitik-samajik-o-sangskritik-adhikar-bishaj-k-anta-q128898331', 'জাতিসংঘের অর্থনৈতিক, সামাজিক ও সাংস্কৃতিক অধিকার চুক্তি, বাংলায়।', 'The UN Covenant on Economic, Social and Cultural Rights, in Bangla.'),
    ],
  },
  {
    key: 'shipping', en: 'Shipping, ports & the sea', bn: 'জাহাজ, বন্দর ও সমুদ্র',
    blurb: 'Why sea power and sea trade made nations rich, how ships are sailed and run, and the great voyages of merchants and sailors.',
    blurbBn: 'সমুদ্রশক্তি ও সমুদ্রবাণিজ্য কেন জাতিকে ধনী করেছে, জাহাজ কীভাবে চালানো হয়, আর বণিক ও নাবিকদের বিখ্যাত যাত্রা।',
    en_items: [
      E(13529, 'A. T. Mahan\'s classic on how control of sea trade shaped history (1890).', 'সমুদ্রবাণিজ্যের নিয়ন্ত্রণ কীভাবে ইতিহাস গড়েছে: মাহানের ক্লাসিক (১৮৯০)।'),
      E(15076, 'Julian Corbett on sea lanes, trade protection and maritime strategy.', 'সমুদ্রপথ, বাণিজ্যের সুরক্ষা ও সামুদ্রিক কৌশল নিয়ে জুলিয়ান করবেট।'),
      E(55054, 'The 1st-century guide to trade and ports from Egypt to India and the Bay of Bengal.', 'মিশর থেকে ভারত ও বঙ্গোপসাগর পর্যন্ত বন্দর ও বাণিজ্যের প্রথম শতকের গাইড।'),
      E(73757, 'W. S. Lindsay\'s history of merchant shipping and commerce from ancient times (volume 1 of 4).', 'প্রাচীনকাল থেকে বাণিজ্যিক জাহাজ ও বাণিজ্যের ইতিহাস: ডব্লিউ. এস. লিন্ডসে।'),
      E(25104, 'How steamships and ocean mail changed world trade in the 19th century.', 'উনিশ শতকে বাষ্পীয় জাহাজ ও সমুদ্র ডাক কীভাবে বিশ্ববাণিজ্য বদলে দিল।'),
      E(54136, 'A popular account of how ocean steamships were built, run and managed.', 'সমুদ্রগামী বাষ্পীয় জাহাজ কীভাবে তৈরি, চালানো ও পরিচালনা করা হতো।'),
      E(57705, 'William Falconer\'s dictionary of ships and sea terms, the sailor\'s reference for a century.', 'জাহাজ ও সমুদ্রের শব্দকোষ: এক শতাব্দী ধরে নাবিকদের রেফারেন্স।'),
      E(40958, 'R. H. Dana\'s handbook of seamanship, ship duties and the law of the sea for sailors.', 'নাবিকদের জন্য জাহাজ চালনা, দায়িত্ব ও সমুদ্র আইনের হ্যান্ডবুক।'),
      E(2055, 'A true account of life as a merchant sailor on a trading voyage around Cape Horn.', 'কেপ হর্ন ঘুরে বাণিজ্যযাত্রায় এক নাবিকের সত্যিকারের জীবন।'),
      E(1058, 'Joseph Conrad, a former merchant captain, on ships, crews, anchors and storms.', 'প্রাক্তন বাণিজ্যিক জাহাজের ক্যাপ্টেন জোসেফ কনরাড: জাহাজ, নাবিক, নোঙর ও ঝড়।'),
      E(6317, 'Joshua Slocum\'s solo voyage around the world: seamanship and courage.', 'একা জাহাজে পৃথিবী ঘোরা: জোশুয়া স্লোকামের নাবিকবিদ্যা ও সাহস।'),
      E(10636, 'Marco Polo\'s travels along the Silk Road and the sea routes of Asia.', 'রেশমপথ আর এশিয়ার সমুদ্রপথ ধরে মার্কো পোলোর ভ্রমণ।'),
    ],
    bn_items: [
      B('prachin-hindudiger-samudrajatra-o-banijya-bistar-q131542268', 'অক্ষয়কুমার দত্তের লেখা: প্রাচীন বাংলা ও ভারতের সমুদ্রযাত্রা ও বাণিজ্য।', 'Akshay Kumar Datta on ancient Indian sea voyages and trade.'),
      B('samudrajaj-i-kalambas-q124096480', 'কলম্বাসের সমুদ্রযাত্রার কাহিনি।', 'The story of Columbus\'s voyages.'),
    ],
  },
  {
    key: 'literature', en: 'Literature & great essays', bn: 'সাহিত্য ও শ্রেষ্ঠ প্রবন্ধ',
    blurb: 'The essay was invented to think aloud on any subject. These are the masters, in English and in Bangla.',
    blurbBn: 'যে-কোনো বিষয়ে খোলা মনে ভাবার জন্যই প্রবন্ধের জন্ম। ইংরেজি ও বাংলার শ্রেষ্ঠ প্রাবন্ধিকেরা এখানে।',
    en_items: [
      E(3600, 'Montaigne, who invented the essay: on friendship, education, fear, habit and how to live.', 'প্রবন্ধের জনক মঁতেন: বন্ধুত্ব, শিক্ষা, ভয়, অভ্যাস আর জীবনযাপন।'),
      E(575, 'Francis Bacon\'s short essays: Of Studies, Of Riches, Of Negotiating, Of Friendship.', 'ফ্রান্সিস বেকনের ছোট প্রবন্ধ: পড়াশোনা, সম্পদ, আলোচনা, বন্ধুত্ব।'),
      E(2944, 'Emerson\'s first essays, including Self-Reliance and Compensation.', 'এমারসনের প্রথম প্রবন্ধমালা, "সেলফ-রিলায়েন্স" ও "কম্পেনসেশন" সহ।'),
      E(3020, 'William Hazlitt\'s lively essays on people, manners and ideas.', 'মানুষ, আচরণ আর ভাবনা নিয়ে উইলিয়াম হ্যাজলিটের প্রাণবন্ত প্রবন্ধ।'),
      E(10343, 'Charles Lamb\'s Essays of Elia, the gentlest and funniest essays in English.', 'চার্লস ল্যাম্বের "এসেজ অব ইলিয়া": ইংরেজির সবচেয়ে কোমল ও রসিক প্রবন্ধ।'),
      E(1091, 'Thomas Carlyle\'s lectures on great men, including his famous lecture on the Prophet Muhammad (peace be upon him).', 'মহাপুরুষদের নিয়ে কার্লাইলের বক্তৃতা, মহানবী মুহাম্মদ (সা.)-কে নিয়ে বিখ্যাত বক্তৃতাসহ।'),
      E(1293, 'John Ruskin on reading good books and the value of real education.', 'ভালো বই পড়া ও প্রকৃত শিক্ষার মূল্য নিয়ে জন রাস্কিন।'),
      E(4212, 'Matthew Arnold on culture, learning and "the best that has been thought and said".', 'সংস্কৃতি, জ্ঞান আর "যা কিছু শ্রেষ্ঠ ভাবা ও বলা হয়েছে" নিয়ে ম্যাথিউ আর্নল্ড।'),
      E(205, 'Thoreau\'s Walden: simple living, self-reliance and nature.', 'থোরোর "ওয়ালডেন": সরল জীবন, আত্মনির্ভরতা আর প্রকৃতি।'),
      E(5428, 'Shelley\'s Defence of Poetry and other essays on the power of literature.', 'কবিতার পক্ষে শেলির প্রবন্ধ ও সাহিত্যের শক্তি নিয়ে অন্যান্য লেখা।'),
      E(70, 'Mark Twain\'s essays, from the witty to the serious.', 'রসিকতা থেকে গভীর ভাবনা: মার্ক টোয়েনের প্রবন্ধ।'),
      E(3361, 'Lord Chesterfield\'s letters to his son on manners, learning and success in the world.', 'আদব-কায়দা, জ্ঞান আর জগতে সফল হওয়া নিয়ে ছেলেকে লেখা লর্ড চেস্টারফিল্ডের চিঠি।'),
    ],
    bn_items: [
      B('bibidh-prabandha-bangkimachandra-chattopadhyaj-1939-q110138177', 'বঙ্কিমচন্দ্রের বিবিধ প্রবন্ধ: ইতিহাস, সাহিত্য, সমাজ ও ধর্ম।', 'Bankim Chandra\'s essays on history, literature and society.'),
      B('kamalakanter-daptar-q131901423', 'বঙ্কিমের রসিক ও গভীর প্রবন্ধমালা, বাংলা সাহিত্যের অমূল্য সম্পদ।', 'Bankim\'s witty, profound essays, a treasure of Bangla prose.'),
      B('matichur-pratham-khanda-q141261324', 'বেগম রোকেয়ার প্রবন্ধ: নারীশিক্ষা ও সমাজের জাগরণ।', 'Begum Rokeya\'s essays on women\'s education and social awakening.'),
      B('birabaler-halakhata-q111764176', 'প্রমথ চৌধুরীর (বীরবল) ঝরঝরে চলিত ভাষার প্রবন্ধ।', 'Pramatha Chaudhuri\'s (Birbal) lively essays in modern colloquial Bangla.'),
      B('prabandha-sanggrah-pratham-khanda-q134698104', 'প্রমথ চৌধুরীর নির্বাচিত প্রবন্ধ সংগ্রহ।', 'Pramatha Chaudhuri\'s collected essays.'),
      B('sabhyatar-sangkat-q24357891', 'রবীন্দ্রনাথের শেষ বড় প্রবন্ধ: সভ্যতার সংকট (১৯৪১)।', 'Tagore\'s last great essay, Crisis in Civilisation (1941).'),
      B('atmashakti-q107443913', 'রবীন্দ্রনাথ: আত্মশক্তি ও স্বনির্ভরতা।', 'Tagore on self-strength and self-reliance.'),
      B('sbadeshi-samaj-rabindranath-thakur-q106756196', 'রবীন্দ্রনাথের "স্বদেশী সমাজ": গ্রাম ও সমাজকে নিজের পায়ে দাঁড় করানো।', 'Tagore\'s Swadeshi Samaj: helping villages stand on their own feet.'),
      B('bibidh-prabandha-pratham-bhag-q106551614', 'ভূদেব মুখোপাধ্যায়ের বিবিধ প্রবন্ধ।', 'Bhudev Mukhopadhyay\'s essays.'),
      B('bideshi-prabandha-sanchaj-n-q117230292', 'বিদেশি শ্রেষ্ঠ প্রবন্ধের বাংলা রূপান্তর: মোহিতলাল মজুমদার।', 'Great foreign essays in Bangla, by Mohitlal Majumdar.'),
    ],
  },
  {
    key: 'islamic', en: 'Islamic thought & civilisation', bn: 'ইসলামি চিন্তা ও সভ্যতা',
    blurb: 'Classic Muslim philosophy, spirituality and history, in old public-domain translations, and Bangla writing on Islam. For the Quran, hadith and tafsir, see our Quran and Islamic library.',
    blurbBn: 'মুসলিম দর্শন, আধ্যাত্মিকতা ও ইতিহাসের ক্লাসিক (পুরোনো, কপিরাইটমুক্ত অনুবাদে), আর ইসলাম নিয়ে বাংলা লেখা। কুরআন, হাদিস ও তাফসিরের জন্য আমাদের কুরআন ও ইসলামি লাইব্রেরি দেখুন।',
    en_items: [
      E(58977, 'Imam al-Ghazali\'s own account of his search for certain knowledge (al-Munqidh min al-Dalal).', 'নিশ্চিত জ্ঞানের সন্ধানে ইমাম গাজ্জালির আত্মকথা (আল-মুনকিয মিনাদ দালাল)।'),
      E(16831, 'Ibn Tufayl\'s Hayy ibn Yaqzan: a philosophical tale of reaching truth through reason.', 'ইবনে তুফায়েলের "হাই ইবনে ইয়াকজান": যুক্তির পথে সত্যে পৌঁছানোর দার্শনিক কাহিনি।'),
      E(64786, 'Al-Hujwiri\'s Kashf al-Mahjub, the oldest Persian treatise on Sufism.', 'আল-হুজভিরির "কাশফুল মাহজুব": তাসাউফের উপর প্রাচীনতম ফারসি গ্রন্থ।'),
      E(66960, 'T. W. Arnold\'s history of how Islam spread peacefully through preaching and trade.', 'দাওয়াত ও বাণিজ্যের মাধ্যমে ইসলাম কীভাবে শান্তিপূর্ণভাবে ছড়িয়েছে: টি. ডব্লিউ. আর্নল্ড।'),
      E(60471, 'Sa\'di\'s Bustan: moral tales and wisdom from the great Persian poet.', 'মহান ফারসি কবি শেখ সাদির "বুস্তাঁ": নীতিকথা ও প্রজ্ঞা।'),
      E(13060, 'Persian literature in translation, including Sa\'di\'s Gulistan.', 'অনুবাদে ফারসি সাহিত্য, শেখ সাদির "গুলিস্তাঁ" সহ।'),
    ],
    bn_items: [
      B('kor-aner-shiksha-q137651881', 'খান বাহাদুর আহসানউল্লাহ: কুরআনের শিক্ষা।', 'Khan Bahadur Ahsanullah on the teachings of the Quran.'),
      B('hajarat-mohammad-q131764874', 'মোহাম্মদ মোজাম্মেল হকের লেখা মহানবীর (সা.) জীবনী।', 'Mohammad Mozammel Haque\'s biography of the Prophet (peace be upon him).'),
      B('isalamer-itihas-q140783025', 'কাজী আকরম হোসেনের ইসলামের ইতিহাস।', 'Kazi Akram Hossain\'s history of Islam.'),
      B('amar-chintadhara-q131597221', 'কবি গোলাম মোস্তফার চিন্তাধারা: ধর্ম, সমাজ ও সাহিত্য।', 'The poet Golam Mostafa\'s essays on faith, society and literature.'),
      B('isalam-o-kamiunijm-q140302931', 'গোলাম মোস্তফা: ইসলাম ও কমিউনিজমের তুলনা।', 'Golam Mostafa compares Islam and communism.'),
    ],
  },
  {
    key: 'philosophy', en: 'Philosophy & wisdom', bn: 'দর্শন ও প্রজ্ঞা',
    blurb: 'The ancient and modern books on reasoning, ethics and character that every educated person is expected to know.',
    blurbBn: 'যুক্তি, নৈতিকতা ও চরিত্র নিয়ে প্রাচীন ও আধুনিক বই, যা প্রত্যেক শিক্ষিত মানুষের জানা উচিত।',
    en_items: [
      E(2680, 'Marcus Aurelius\'s private notes on duty, self-control and calm.', 'কর্তব্য, আত্মসংযম আর প্রশান্তি নিয়ে মার্কাস অরেলিয়াসের ব্যক্তিগত নোট।'),
      E(1497, 'Plato\'s Republic: justice, education and the ideal state.', 'প্লেটোর "রিপাবলিক": ন্যায়, শিক্ষা ও আদর্শ রাষ্ট্র।'),
      E(1656, 'Socrates\' defence at his trial: the examined life.', 'বিচারসভায় সক্রেটিসের আত্মপক্ষ সমর্থন: যাচাই করা জীবন।'),
      E(8438, 'Aristotle\'s Ethics: virtue, character, friendship and happiness.', 'অ্যারিস্টটলের নীতিশাস্ত্র: গুণ, চরিত্র, বন্ধুত্ব ও সুখ।'),
      E(3330, 'The sayings of Confucius on learning, family and good government.', 'শিক্ষা, পরিবার ও সুশাসন নিয়ে কনফুসিয়াসের বাণী।'),
      E(2808, 'Cicero\'s short treatises on friendship and on growing old well.', 'বন্ধুত্ব আর সুন্দরভাবে বার্ধক্যে পৌঁছানো নিয়ে সিসেরোর ছোট লেখা।'),
      E(34901, 'J. S. Mill\'s On Liberty: free speech and the limits of power.', 'মিলের "অন লিবার্টি": মত প্রকাশের স্বাধীনতা ও ক্ষমতার সীমা।'),
      E(26659, 'William James\'s essays on belief, will and whether life is worth living.', 'বিশ্বাস, ইচ্ছাশক্তি আর জীবনের মূল্য নিয়ে উইলিয়াম জেমসের প্রবন্ধ।'),
      E(41838, 'A plain guide to logic and clear thinking.', 'যুক্তিবিদ্যা ও পরিষ্কার চিন্তার সহজ গাইড।'),
    ],
    bn_items: [],
  },
  {
    key: 'science', en: 'Science & discovery', bn: 'বিজ্ঞান ও আবিষ্কার',
    blurb: 'Great scientists explaining their work to ordinary readers, including the Bengali pioneers Jagadish Chandra Bose and Prafulla Chandra Ray.',
    blurbBn: 'মহান বিজ্ঞানীরা সাধারণ পাঠকের জন্য নিজেদের কাজ বুঝিয়েছেন, বাঙালি পথিকৃৎ জগদীশচন্দ্র বসু ও প্রফুল্লচন্দ্র রায়সহ।',
    en_items: [
      E(14474, 'Michael Faraday\'s famous lectures for young people: all of chemistry in one candle.', 'তরুণদের জন্য ফ্যারাডের বিখ্যাত বক্তৃতা: একটি মোমবাতিতে গোটা রসায়ন।'),
      E(1228, 'Darwin\'s On the Origin of Species (1859), first edition text.', 'ডারউইনের "অন দ্য অরিজিন অব স্পিসিস" (১৮৫৯), প্রথম সংস্করণ।'),
      E(21076, 'Euclid\'s Elements, Books I–VI: the 2,300-year-old foundation of geometry and proof.', 'ইউক্লিডের "এলিমেন্টস", ১–৬ খণ্ড: ২৩০০ বছরের পুরোনো জ্যামিতি ও প্রমাণের ভিত্তি।'),
      E(2931, 'T. H. Huxley\'s essays on biology and the place of humans in nature.', 'জীববিজ্ঞান ও প্রকৃতিতে মানুষের স্থান নিয়ে টি. এইচ. হাক্সলির প্রবন্ধ।'),
      E(41839, 'Hundreds of simple science experiments explained for young readers.', 'তরুণ পাঠকদের জন্য শত শত সহজ বিজ্ঞান-পরীক্ষার ব্যাখ্যা।'),
    ],
    bn_items: [
      B('abyakta-q16344848', 'আচার্য জগদীশচন্দ্র বসুর প্রবন্ধ: উদ্ভিদের প্রাণ, বিজ্ঞান ও জীবন।', 'Jagadish Chandra Bose\'s essays on plant life, science and living.'),
      B('acharyya-praphullachandra-raj-er-prabandha-o-baktritaba-q106833027', 'আচার্য প্রফুল্লচন্দ্র রায়ের প্রবন্ধ ও বক্তৃতা: বিজ্ঞান, শিল্প ও ব্যবসায় বাঙালি।', 'Prafulla Chandra Ray\'s essays and speeches on science, industry and Bengalis in business.'),
      B('atmacharit-praphullachandra-raj-q106833859', 'বিজ্ঞানী ও শিল্পোদ্যোক্তা প্রফুল্লচন্দ্র রায়ের আত্মজীবনী (বেঙ্গল কেমিক্যালসের প্রতিষ্ঠাতা)।', 'The autobiography of the chemist and founder of Bengal Chemicals.'),
      B('bijnanarahasya-1884-q108216412', 'বঙ্কিমচন্দ্রের সহজ ভাষায় বিজ্ঞানের প্রবন্ধ।', 'Bankim Chandra\'s popular science essays.'),
      B('jijnasa-q111189936', 'রামেন্দ্রসুন্দর ত্রিবেদীর বিজ্ঞান ও দর্শনের প্রবন্ধ।', 'Ramendrasundar Tribedi\'s essays on science and philosophy.'),
      B('jagat-katha-q111189808', 'রামেন্দ্রসুন্দর ত্রিবেদী: বিশ্বজগতের কথা।', 'Ramendrasundar Tribedi on the universe.'),
      B('prakriti-q140797125', 'রামেন্দ্রসুন্দর ত্রিবেদী: প্রকৃতি ও প্রাকৃতিক নিয়ম।', 'Ramendrasundar Tribedi on nature and natural law.'),
    ],
  },
  {
    key: 'society', en: 'Society, education & freedom', bn: 'সমাজ, শিক্ষা ও স্বাধীনতা',
    blurb: 'Writings that changed how people think about education, rights, self-government and human dignity.',
    blurbBn: 'যে লেখাগুলো শিক্ষা, অধিকার, স্বশাসন আর মানবমর্যাদা নিয়ে মানুষের ভাবনা বদলে দিয়েছে।',
    en_items: [
      E(2376, 'Booker T. Washington\'s autobiography: education, hard work and self-help after slavery.', 'দাসত্ব থেকে মুক্তির পর শিক্ষা, পরিশ্রম ও আত্মনির্ভরতা: বুকার টি. ওয়াশিংটনের আত্মজীবনী।'),
      E(23, 'Frederick Douglass\'s own story of escaping slavery by learning to read.', 'পড়তে শিখে দাসত্ব থেকে পালানোর গল্প: ফ্রেডরিক ডগলাসের আত্মকথা।'),
      E(852, 'John Dewey on what education is for and how people really learn.', 'শিক্ষার উদ্দেশ্য আর মানুষ আসলে কীভাবে শেখে: জন ডিউই।'),
      E(147, 'Thomas Paine\'s Common Sense, the pamphlet that sparked American independence.', 'টমাস পেইনের "কমন সেন্স": যে পুস্তিকা আমেরিকার স্বাধীনতার আগুন জ্বালায়।'),
      E(1404, 'The Federalist Papers: how a constitution divides and limits power.', 'ফেডারেলিস্ট পেপারস: সংবিধান কীভাবে ক্ষমতা ভাগ ও সীমিত করে।'),
      E(71, 'Thoreau\'s essay on conscience and unjust laws, which inspired Gandhi.', 'বিবেক ও অন্যায় আইন নিয়ে থোরোর প্রবন্ধ, যা গান্ধীকে অনুপ্রাণিত করেছিল।'),
    ],
    bn_items: [
      B('barttaman-bharat-q51453769', 'স্বামী বিবেকানন্দের "বর্ত্তমান ভারত": সমাজ ও ইতিহাসের বিশ্লেষণ।', 'Vivekananda\'s analysis of Indian society and history.'),
      B('shiksha-q106790897', 'রবীন্দ্রনাথের শিক্ষাবিষয়ক প্রবন্ধ: মাতৃভাষায় শিক্ষা ও আনন্দময় পাঠ।', 'Tagore\'s essays on education in the mother tongue.'),
      B('shikshar-bikiran-q106706132', 'রবীন্দ্রনাথ: শিক্ষাকে সবার কাছে পৌঁছে দেওয়া।', 'Tagore on spreading education to everyone.'),
      B('manabadhikarer-sarbajanin-ghoshanapatra-q128902311', 'জাতিসংঘের মানবাধিকারের সর্বজনীন ঘোষণাপত্র, বাংলায়।', 'The Universal Declaration of Human Rights, in Bangla.'),
    ],
  },
];

// NIMONAS's own free lessons (nimonas.net, our sister site): practical trade, shipping, L/C and metals.
const N = 'https://nimonas.net';
export const NIMONAS_PATHS = [
  { en: 'Shipping & freight fundamentals', bn: 'শিপিং ও ফ্রেইটের মূল কথা', href: `${N}/knowledge/paths/shipping`, lessons: [
    ['How sea freight works: who does what', 'shipping-01-how-sea-freight-works'], ['Containers and equipment', 'shipping-02-containers-and-equipment'], ['FCL or LCL: full container or shared', 'shipping-03-fcl-vs-lcl'], ['From booking to sailing: the export timeline', 'shipping-04-booking-to-sailing'], ['The bill of lading and the sea waybill', 'shipping-05-bill-of-lading'], ['Freight rates and surcharges', 'shipping-06-freight-and-surcharges'], ['Incoterms for sea freight', 'shipping-07-incoterms-for-sea'], ['Customs clearance and HS codes', 'shipping-08-customs-and-hs-codes'], ['Demurrage, detention and storage', 'shipping-09-demurrage-and-detention'], ['Cargo safety, insurance and claims', 'shipping-10-safety-insurance-claims']] },
  { en: 'Letters of credit & trade finance', bn: 'এলসি ও ট্রেড ফাইন্যান্স', href: `${N}/knowledge/paths/lc`, lessons: [
    ['Why letters of credit exist', 'lc-01-why-letters-of-credit'], ['The parties and the life of an L/C', 'lc-02-parties-and-lifecycle'], ['Types of letter of credit', 'lc-03-types-of-credit'], ['Reading an L/C (the MT700 message)', 'lc-04-reading-an-lc'], ['The documents a credit asks for', 'lc-05-documents-required'], ['Examination and discrepancies', 'lc-06-examination-and-discrepancies'], ['Costs, risks and financing', 'lc-07-costs-risks-financing'], ['Working with your bank, step by step', 'lc-08-working-with-your-bank']] },
  { en: 'LME, metals & commodity trading', bn: 'এলএমই, ধাতু ও কমোডিটি ট্রেডিং', href: `${N}/knowledge/paths/lme`, lessons: [
    ['What the LME is and why it matters', 'lme-01-what-is-the-lme'], ['Contracts and specifications', 'lme-02-contracts-and-specifications'], ['Cash, 3-month and official prices', 'lme-03-lme-prices'], ['Contango and backwardation', 'lme-04-contango-backwardation'], ['Warehouses, warrants and stocks', 'lme-05-warehouses-and-warrants'], ['Physical premiums', 'lme-06-physical-premiums'], ['Pricing a physical metal contract', 'lme-07-pricing-a-physical-contract'], ['Hedging basics', 'lme-08-hedging-basics'], ['Options and price protection', 'lme-09-options-and-risk'], ['Reading market data and setting a risk policy', 'lme-10-market-data-and-risk-policy']] },
].map((p) => ({ ...p, lessons: p.lessons.map(([t, s]) => ({ t, href: `${N}/knowledge/lessons/${s}` })) }));

export const NIMONAS_GUIDES = [
  ['Incoterms 2020 explained with examples', 'ইনকোটার্মস ২০২০', '/learn-incoterms'],
  ['Letter of credit (L/C) course', 'এলসি কোর্স', '/learn-lc'],
  ['UCP 600, article by article', 'ইউসিপি ৬০০', '/learn-ucp600'],
  ['Bangladesh import and export procedure', 'বাংলাদেশের আমদানি-রপ্তানি পদ্ধতি', '/learn-trade-procedure'],
  ['HS code search and import duty calculator', 'এইচএস কোড ও শুল্ক হিসাব', '/learn-hs-tariff'],
  ['LME, currency, oil, cotton and freight markets', 'বাজার বোঝা: এলএমই, মুদ্রা, তেল, তুলা', '/learn-markets'],
  ['Be the L/C document checker', 'এলসি ডকুমেন্ট যাচাই অনুশীলন', '/learn-checker'],
  ['Shipping and trade words: flashcards', 'শিপিং ও বাণিজ্যের শব্দ', '/learn-cards'],
].map(([en, bn, p]) => ({ en, bn, href: N + p }));

// Official free publications, linked through the NIMONAS Knowledge Hub (which links on to the publisher).
export const OFFICIAL_READING = [
  ['Understanding the WTO', 'World Trade Organization', 'wto-understanding'],
  ['World Trade Report 2026', 'World Trade Organization', 'wto-wtr-2026'],
  ['Review of Maritime Transport 2025', 'UNCTAD', 'unctad-rmt-2025'],
  ['UN Convention on Contracts for the International Sale of Goods (CISG)', 'UNCITRAL', 'cisg'],
  ['Rotterdam Rules (carriage of goods by sea)', 'UNCITRAL', 'rotterdam-rules'],
  ['ICC rules for trade finance (UCP 600, ISBP, URC 522, URDG 758)', 'International Chamber of Commerce', 'icc-rules'],
  ['Trade Finance Guide: a quick reference', 'U.S. International Trade Administration', 'trade-finance-guide'],
  ['Model Contracts for Small Firms', 'International Trade Centre', 'itc-model-contracts'],
  ['Harmonized System: frequently asked questions', 'World Customs Organization', 'wco-hs-faq'],
  ['SAFE Framework of Standards', 'World Customs Organization', 'wco-safe'],
  ['CTU Code: packing cargo transport units', 'IMO / ILO / UNECE', 'ctu-code'],
  ['Logistics Performance Index', 'World Bank', 'lpi'],
  ['Guidelines for Foreign Exchange Transactions (GFET)', 'Bangladesh Bank', 'bb-gfet'],
  ['World Economic Outlook, April 2026', 'International Monetary Fund', 'imf-weo-2026'],
  ['Commodity Markets (The Pink Sheet)', 'World Bank', 'wb-pink-sheet'],
  ['Principles of Economics, 3rd edition (free textbook)', 'OpenStax, Rice University', 'openstax-econ'],
  ['Principles of Accounting, Vol. 1: Financial Accounting', 'OpenStax, Rice University', 'openstax-fin-acc'],
  ['MIT 15.401 Finance Theory I (free course)', 'MIT OpenCourseWare', 'mit-15401'],
].map(([t, by, id]) => ({ t, by, href: `${N}/knowledge/r/${id}` }));
