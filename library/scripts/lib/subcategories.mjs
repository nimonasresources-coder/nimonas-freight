// Subcategories for each NIMONAS category, in English and Bangla, so readers can narrow a big shelf.
// A book joins every subcategory whose pattern matches its subject headings, Project Gutenberg bookshelves,
// Library of Congress class or (for Bangla books) its Wikisource genre. Books that match none stay in the
// category and appear under "More".
const S = (key, en, bn, rx) => ({ key, en, bn, rx });

export const SUBCATEGORIES = {
  'literature-fiction': [
    S('novels', 'Novels', 'উপন্যাস', /\bfiction\b(?! -- juvenile)|novel|উপন্যাস|কল্পকাহিনী/i),
    S('short-stories', 'Short stories', 'ছোটগল্প', /short stor|ছোটগল্প|গল্প/i),
    S('poetry', 'Poetry', 'কবিতা', /poetry|poems|verse|কবিতা|কাব্য|মহাকাব্য/i),
    S('drama', 'Drama & plays', 'নাটক', /drama|plays|tragedies|comedies|নাটক|নাট্য|প্রহসন/i),
    S('essays', 'Essays', 'প্রবন্ধ', /essays|প্রবন্ধ/i),
    S('mystery', 'Mystery & detective', 'রহস্য ও গোয়েন্দা', /mystery|detective|crime|রহস্য|গোয়েন্দা|গোয়েন্দা|অপরাধ/i),
    S('adventure', 'Adventure', 'অভিযান', /adventure|sea stories|pirates|অভিযান/i),
    S('historical', 'Historical fiction', 'ঐতিহাসিক কাহিনি', /historical fiction|ঐতিহাসিক কল্পকাহিনী|ঐতিহাসিক নাটক/i),
    S('scifi', 'Science fiction & fantasy', 'বিজ্ঞান কল্পকাহিনি ও ফ্যান্টাসি', /science fiction|science-fiction|fantasy|কল্পবিজ্ঞান/i),
    S('humour', 'Humour', 'রম্য ও হাস্যরস', /humor|humour|wit and humor|satire|কৌতুক|রম্য|ব্যঙ্গ/i),
    S('translated', 'Translated into Bangla', 'বাংলায় অনূদিত', /অনুবাদকর্ম/),
  ],
  'science-technology': [
    S('physics', 'Physics', 'পদার্থবিজ্ঞান', /physics|mechanics|electricity|optics|^QC/i),
    S('chemistry', 'Chemistry', 'রসায়ন', /chemistry|^QD/i),
    S('biology', 'Biology & evolution', 'জীববিজ্ঞান', /biology|evolution|zoology|botany|natural history|^Q[HKL]/i),
    S('astronomy', 'Astronomy', 'জ্যোতির্বিজ্ঞান', /astronomy|planets|solar system|^QB/i),
    S('earth', 'Earth sciences', 'ভূবিজ্ঞান', /geology|earth sciences|meteorology|mineral|^QE/i),
    S('technology', 'Technology & inventions', 'প্রযুক্তি ও আবিষ্কার', /technology|inventions|computing|^T/i),
  ],
  'history-civilisation': [
    S('ancient', 'Ancient world', 'প্রাচীন বিশ্ব', /ancient|greece|rome|egypt|babylon|প্রাচীন/i),
    S('islamic', 'Islamic & Middle Eastern history', 'ইসলামি ও মধ্যপ্রাচ্যের ইতিহাস', /islam|arab|ottoman|turkey|persia|iran|moors|caliph|ইসলাম|মুসলমান|মোগল|মুঘল/i),
    S('south-asia', 'India, Bengal & South Asia', 'ভারত, বাংলা ও দক্ষিণ এশিয়া', /india|bengal|bangla|পলাশী|বাংলা|ভারত|সিপাহী/i),
    S('medieval', 'Medieval', 'মধ্যযুগ', /middle ages|medieval|crusades|মধ্যযুগ/i),
    S('modern', 'Modern history', 'আধুনিক ইতিহাস', /19th century|20th century|revolution|world war|modern|আধুনিক/i),
    S('warfare', 'War & military', 'যুদ্ধ ও সামরিক ইতিহাস', /war\b|warfare|military|battles|যুদ্ধ/i),
    S('europe', 'Britain & Europe', 'ব্রিটেন ও ইউরোপ', /england|britain|great britain|france|europe|germany|italy|russia|spain/i),
    S('americas', 'The Americas', 'আমেরিকা', /united states|america|canada|mexico|^[EF]/i),
  ],
  'philosophy-psychology': [
    S('ethics', 'Ethics & conduct', 'নীতিশাস্ত্র ও আচরণ', /ethics|conduct of life|virtue|moral|নীতি/i),
    S('ancient', 'Ancient & classical philosophy', 'প্রাচীন দর্শন', /philosophy, ancient|plato|aristotle|stoic|socrates|greek/i),
    S('eastern', 'Eastern & Islamic philosophy', 'প্রাচ্য ও ইসলামি দর্শন', /philosophy, (chinese|indic|arab|islamic|oriental)|islamic philosophy|taoism|confucian|sufism|বেদান্ত/i),
    S('political', 'Political philosophy', 'রাষ্ট্রদর্শন', /political science|political philosophy|state, the|liberty|social contract/i),
    S('logic', 'Logic & reasoning', 'যুক্তিবিদ্যা', /logic|reasoning|^BC/i),
    S('psychology', 'Psychology & the mind', 'মনোবিজ্ঞান', /psychology|mind|memory|dream|^BF/i),
  ],
  'business-economics': [
    S('economics', 'Economics', 'অর্থনীতি', /economics|political economy|wealth|অর্থনীতি|^HB/i),
    S('trade', 'Trade & commerce', 'বাণিজ্য', /commerce|trade|merchant|shipping|tariff|বাণিজ্য|^HF/i),
    S('finance', 'Money, banking & finance', 'অর্থ, ব্যাংক ও ফিনান্স', /money|banks|banking|finance|credit|currency|^HG/i),
    S('success', 'Success & self-improvement', 'সাফল্য ও আত্মোন্নয়ন', /success|self-help|self-culture|conduct of life|thrift/i),
    S('labour', 'Work, labour & industry', 'শ্রম ও শিল্প', /labor|labour|industr|workers|^HD/i),
  ],
  'education-learning': [
    S('teaching', 'Teaching', 'শিক্ষাদান', /teaching|education|schools|শিক্ষা/i),
    S('textbooks', 'Textbooks & readers', 'পাঠ্যবই', /readers|textbooks|primers|পাঠ্যপুস্তক|পাঠ্য/i),
    S('howto', 'Study & how-to', 'নিজে শিখুন', /study|how-to|handbooks|manuals|self-instruction/i),
  ],
  'mathematics-statistics': [
    S('arithmetic', 'Arithmetic', 'পাটিগণিত', /arithmetic|পাটিগণিত/i),
    S('geometry', 'Geometry', 'জ্যামিতি', /geometry|euclid|জ্যামিতি/i),
    S('algebra', 'Algebra & calculus', 'বীজগণিত ও ক্যালকুলাস', /algebra|calculus|বীজগণিত/i),
    S('statistics', 'Statistics & probability', 'পরিসংখ্যান', /statistic|probabilit/i),
    S('recreations', 'Puzzles & recreations', 'ধাঁধা ও খেলা', /recreations|puzzles|games/i),
  ],
  'medicine-health': [
    S('medicine', 'Medicine', 'চিকিৎসা', /medicine|medical|surgery|disease|চিকিৎসা/i),
    S('health', 'Health & hygiene', 'স্বাস্থ্য', /health|hygiene|স্বাস্থ্য/i),
    S('nutrition', 'Food & nutrition', 'খাদ্য ও পুষ্টি', /nutrition|diet|cookery|food|রান্না/i),
  ],
  'law-politics': [
    S('law', 'Law', 'আইন', /\blaw\b|legal|constitution|আইন/i),
    S('government', 'Government & politics', 'সরকার ও রাজনীতি', /politics|government|democracy|রাজনীতি/i),
    S('society', 'Society & sociology', 'সমাজ ও সমাজবিজ্ঞান', /social|society|sociology|women|সমাজ/i),
  ],
  'religion-spirituality': [
    S('scripture', 'Scriptures of other faiths', 'অন্যান্য ধর্মগ্রন্থ', /vedas|upanishad|dhammapada|buddh|hindu|বেদ|উপনিষদ|গীতা|ধম্মপদ/i),
    S('comparative', 'Comparative religion', 'তুলনামূলক ধর্ম', /religion|religions/i),
    S('mythology', 'Mythology & legends', 'পুরাণ ও কিংবদন্তি', /mytholog|legends|folklore|পৌরাণিক|পুরাণ|উপকথা/i),
  ],
  'languages-linguistics': [
    S('grammar', 'Grammar', 'ব্যাকরণ', /grammar|ব্যাকরণ/i),
    S('dictionaries', 'Dictionaries', 'অভিধান', /dictionar|অভিধান/i),
    S('writing', 'Writing & rhetoric', 'লেখা ও বাগ্মিতা', /rhetoric|writing|composition|style|public speaking/i),
  ],
  'arts-culture': [
    S('art', 'Art & painting', 'চিত্রকলা', /\bart\b|painting|drawing|শিল্প|চিত্র/i),
    S('music', 'Music', 'সংগীত', /music|songs|সংগীত|গান/i),
    S('architecture', 'Architecture', 'স্থাপত্য', /architecture|স্থাপত্য/i),
    S('hobbies', 'Sports, games & hobbies', 'খেলাধুলা ও শখ', /sports|games|hobbies|chess|hunting|fishing/i),
  ],
  'biography': [
    S('biography', 'Biography', 'জীবনী', /biograph|জীবনী/i),
    S('autobiography', 'Autobiography & memoirs', 'আত্মজীবনী ও স্মৃতিকথা', /autobiograph|memoir|personal narratives|diaries|আত্মজীবনী|স্মৃতিকথা/i),
    S('letters', 'Letters', 'চিঠিপত্র', /correspondence|letters|চিঠিপত্র|পত্র/i),
    S('lives-of-saints', 'Lives of the pious', 'সাধুজীবনী', /সাধুজীবনী|saints/i),
  ],
  'children-young-readers': [
    S('fairy-tales', 'Fairy tales & fables', 'রূপকথা ও উপকথা', /fairy tales|fables|folklore|রূপকথা|উপকথা/i),
    S('stories', 'Stories for children', 'ছোটদের গল্প', /juvenile fiction|children's stories|শিশুতোষ/i),
    S('poems', 'Poems & rhymes', 'ছড়া ও কবিতা', /juvenile poetry|nursery rhymes|ছড়া/i),
    S('young-adult', 'Young adult', 'কিশোর', /young adult|school stories|boys|girls|কিশোর/i),
    S('learning', 'Learning & non-fiction', 'শেখা ও জানা', /juvenile literature/i),
  ],
  'geography-travel': [
    S('travel', 'Travel writing', 'ভ্রমণকাহিনি', /description and travel|travel|ভ্রমণ/i),
    S('exploration', 'Exploration & voyages', 'অভিযান ও সমুদ্রযাত্রা', /discovery and exploration|voyages|explor|arctic|polar/i),
    S('geography', 'Geography & maps', 'ভূগোল', /geography|maps|ভূগোল/i),
  ],
  'engineering': [
    S('civil', 'Civil & building', 'পুরকৌশল ও নির্মাণ', /civil engineering|building|bridges|roads|^TA|^TH/i),
    S('mechanical', 'Mechanical & engines', 'যান্ত্রিক', /mechanical|engines|machinery|steam|^TJ/i),
    S('electrical', 'Electrical & radio', 'বৈদ্যুতিক', /electric|radio|telegraph|^TK/i),
  ],
  'environment-nature': [
    S('nature', 'Nature', 'প্রকৃতি', /nature|natural history|প্রকৃতি/i),
    S('animals', 'Animals & birds', 'পশুপাখি', /animals|birds|insects|dogs|horses|পশু|পাখি/i),
    S('gardening', 'Gardening & plants', 'বাগান ও উদ্ভিদ', /gardening|plants|flowers|trees|botany/i),
    S('agriculture', 'Farming & agriculture', 'কৃষি', /agricultur|farm|কৃষি/i),
  ],
  'research-academic': [
    S('reports', 'Reports & papers', 'প্রতিবেদন ও গবেষণাপত্র', /reports|papers|proceedings|transactions/i),
    S('textbooks', 'Textbooks', 'পাঠ্যবই', /textbooks|পাঠ্যপুস্তক/i),
  ],
  'encyclopedias-reference': [
    S('encyclopedias', 'Encyclopedias', 'বিশ্বকোষ', /encyclop|বিশ্বকোষ/i),
    S('dictionaries', 'Dictionaries', 'অভিধান', /dictionar|অভিধান/i),
    S('almanacs', 'Almanacs & yearbooks', 'পঞ্জিকা ও বর্ষপঞ্জি', /almanac|yearbook|পঞ্জিকা/i),
  ],
};

export function subcategoriesOf(b, catSlug) {
  const subs = SUBCATEGORIES[catSlug];
  if (!subs) return [];
  const pieces = [...(b.subjects || []), ...(b.shelves || []), ...(b.locc || [])].map(String);
  return subs.filter((s) => pieces.some((p) => s.rx.test(p))).map((s) => s.key);
}
