// Content policy for NIMONAS LIBRARY.
// The library is a place of knowledge that respects Islam. We leave out:
//  1. works written to attack or belittle Islam, the Quran or the Prophet Muhammad (peace be upon him):
//     missionary polemics against Muslims, mocking or "debunking" lives of the Prophet, works that
//     depict him in fiction, and Quran translations whose prefaces call the Quran a forgery
//     (our own Quran section has the Arabic text with Muslim translations);
//  2. works written to attack belief in God or religion as such (atheist and anti-religion polemics);
//  3. erotica and sex manuals; occult, magic, astrology and fortune-telling manuals; books that
//     promote alcohol.
// Scholarship about Islam by non-Muslims stays when it is respectful history, art, philosophy or travel.
// The general catalogue still includes the scriptures and literature of other faiths, for study.
// Every rule is listed here so anyone can check it. To report a book: /about/report/.

// 1. Project Gutenberg numbers, checked one by one (catalogue scan of every Islam-related title, 2026-12-18).
export const BLOCKED_PG = new Map([
  [2800, 'Quran translation (Rodwell) with a preface denying that the Quran is revelation'],
  [3434, 'Quran translation (Rodwell) with a preface denying that the Quran is revelation'],
  [7440, 'Quran translation (Sale) with a preface calling Islam an imposture'],
  [10738, 'presents the Prophet as the human "founder" of Islam, in a Christian polemical frame'],
  [14064, 'missionary life of the Prophet'],
  [14867, 'Christian apologetics ranking Islam below Christianity'],
  [15658, 'Zwemer, missionary to Muslims'],
  [30178, 'Zwemer, missionary to Muslims ("Lands of Darkness")'],
  [56314, 'Zwemer, missionary to Muslims'],
  [63928, 'Zwemer, missionary to Muslims'],
  [74846, 'Zwemer, missionary to Muslims'],
  [16996, 'missionary critique of Islam (Muir and Mitchell)'],
  [20660, 'missionary critique of Islam (Sell)'],
  [21512, 'missionary account of Persia'],
  [24107, 'Stoddard: racist account of the Muslim world'],
  [34172, 'Christian polemic against Islam ("Mohammed\'s Flood")'],
  [35873, 'biography of a missionary to Muslims'],
  [39463, 'missionary account of Muslim women'],
  [49569, '"under the curse of Islam"'],
  [49257, 'Bahai doctrine presented as a new revelation after the Prophet'],
  [54782, 'Noldeke: sketches deriding the Quran'],
  [57208, 'Burton: hateful essays on Jews, Roma and Islam'],
  [61806, 'Nation of Islam report (and still under copyright in Bangladesh)'],
  [62990, 'missionary study book on Islam'],
  [63390, 'polemical history ("the threatened yoke of the Saracens")'],
  [72386, 'Muir: hostile history of the early Caliphate'],
  [73644, 'Dibble: "debunking" life of the Prophet'],
  [17435, 'novel that depicts the Prophet as a character'],
  [10163, 'Snouck Hurgronje: colonial lectures belittling Islam'],
  [4943, 'Churchill, The River War: passages deriding Islam ("the curses which Mohammedanism lays")'],
  [9404, 'Churchill, The Malakand Field Force: passages deriding Islam as fanaticism'],
  // Dante's Divine Comedy (Inferno, canto 28) places the Prophet in Hell.
  [1001, 'Dante: the Inferno degrades the Prophet (canto 28)'],
  [1004, 'Dante: the Inferno degrades the Prophet (canto 28)'],
  [1005, 'Dante: the Inferno degrades the Prophet (canto 28)'],
  [8800, 'Dante: the Inferno degrades the Prophet (canto 28)'],
  [8789, 'Dante: the Inferno degrades the Prophet (canto 28)'],
  [41537, 'Dante: the Inferno degrades the Prophet (canto 28)'],
]);

// Bangla Wikisource records (slug without "bn/"), checked one by one.
export const BLOCKED_BN = new Map([
  ['bharater-sukh-shashi-jaban-kabale-q118896327', 'play that calls Muslims "yavana" and portrays them as a curse on India'],
  ['isalami-dharmatattba-ebar-ghare-pherar-pala-q112035802', 'polemic urging Muslims to leave Islam'],
  ['ek-najare-isalam-q112035815', 'polemic against Islam by the same writer'],
  ['nastik-o-japani-jogi-q119950424', 'Blavatsky: theosophy and occultism'],
]);

// The Bible: scripture editions, Bible-story books, commentaries and sermons are left out (decision of the
// library's owner, 2026-12-18). Literature that only takes its subject from the Bible stays (Paradise Lost,
// Ben-Hur), as do history and science books about it.
const BIBLE_SUBJECT_RX = /^bible\b/i;
const BIBLE_TITLE_RX = /\b(holy bible|holy scripture|scripture biography|bible studies|expositions? of|quiet talks on|interpreted for|the bible\b(?! in spain)|king james (version|bible)|douay|world english bible|vulgate|new testament|old testament|the (four )?gospels\b|gospels? (of|according to) (st\.? |saint )?(matthew|mark|luke|john)|suppressed gospels|book of psalms|the psalms\b|children's bible|bible stor(y|ies))/i;
const BIBLE_KEEP_RX = /-- (fiction|poetry|drama)$|^bible plays|^bible and science|^bible\. old testament -- legends|^bible -- chronology/i;
const BLOCKED_BN_BIBLE = /বাইবেল|ইঞ্জিল|ইঞ্জীল|বাইবল|ধর্ম্ম?পুস্তক|সুসমাচার|নূতন নিয়ম|পুরাতন নিয়ম|গীতসংহিতা/;
const bibleReason = (b) => {
  if (b.origin === 'bnws') return BLOCKED_BN_BIBLE.test(b.title || '') ? 'the Bible (Bangla translation or gospel tract)' : '';
  if (b.origin === 'pg' && Number(b.source_id) === 15968) return ''; // George Bethune English (a convert to Islam), not a Bible edition
  const subj = (b.subjects || []).map((x) => String(x).trim());
  if (subj.some((x) => BIBLE_KEEP_RX.test(x))) return '';
  if (subj.some((x) => BIBLE_SUBJECT_RX.test(x)) || BIBLE_TITLE_RX.test(b.title || '')) return 'the Bible';
  return '';
};

// Titles and authors that are left out wherever they appear (also catches other editions).
const TITLE_RX = /\b(mahomet|mohammed|mahommed|mohamet)\b.*\b(imposture|impostor|false prophet)|\bfalse prophet\b|age of reason|the antichrist|the anti-christ|twilight of the idols|necessity of atheism|apology for atheism|atheist manifesto|path to atheism|mistakes of (moses|jesus)|bible romances|crimes of christianity|tyranny of god|is the bible indictable|sixteen crucified saviou?rs|frauds and follies of the fathers|fanny hill|kama ?sutra|ananga ranga|perfumed garden|\bsatanis|black magic|devil-worship|witches' dream book|fortune[- ]tell|telling fortunes|\bhoroscope\b|nostradam|tetrabiblos|\btarot\b|cartomancy|palmistry|bartender|\bcocktails?\b|mix and serve|home made wines|wine-maker|brewing of beer|practical brewer|london and country brewer|the flowing bowl|the art of drinking|champagne|curiosities of ale|american beers|beer, its history|abdu'l-bah|bah[aá]'u'll[aá]h/i;
// Writers of atheist and anti-religion polemics.
const AUTHOR_RX = /\bingersoll, robert\b|\bbradlaugh\b|\bfoote, g(eorge)?\.? ?w|\bwheeler, joseph mazzini|\bholyoake\b|\bholbach\b|\bmeslier\b|\bfeuerbach\b|\bremsburg\b|\bgraves, kersey\b|\bmangasarian\b|\btaylor, robert, 1784|\bblavatsky\b|\bbesant, annie\b|\bleadbeater\b|\bpaine, thomas\b.*\bage of reason\b/i;
// Library of Congress subject headings for erotica, occult practice and the promotion of alcohol.
const SUBJECT_RX = [
  /^erotic (literature|fiction|stories|poetry)|^erotica|^erotic literature,|^flagellants and flagellation/i,
  /^occultism(?! -- (history|controversial))|^theosophy|^spiritualism$|^mediums$|^satanism|^fortune-telling|^palmistry|^divination|^astrology$|^magic, (black|ceremonial)|^necromancy|^hermetism/i,
  /^bahai faith|^babism/i,
  /^wine and wine making|^cocktails|^liquors|^brewing$|^drinking songs|^bartending|^alcoholic beverages$/i,
  /^atheism -- (early works|doctrines)|^free thought$|^freethinkers$|^secularism$|^(christianity|religion|bible|theism|god|islam|qur'an|koran) -- controversial literature/i,
];
// Critical, historical or scholarly works on these subjects stay (they warn against superstition).
const KEEP_RX = /delusion|superstitions? of|swindlers|impostors|history and criticism|psychical research|exposé|unmasking|miracle mongers|discoverie of witchcraft|mathemat|controvers.*atheism|apologetics/i;
// Writers whose books are kept although a subject heading above matches (they defend faith, or are core philosophy).
const KEEP_AUTHOR_RX = /\btolstoy\b|\bspinoza\b|\bhume, david\b|\bmill, john stuart\b|\bchesterton\b|\bhoudini\b|\bmackay, charles\b/i;

export function blockReason(b) {
  if (b.origin === 'pg' && BLOCKED_PG.has(Number(b.source_id))) return BLOCKED_PG.get(Number(b.source_id));
  const bib = bibleReason(b);
  if (bib) return bib;
  if (b.origin === 'bnws') { const k = String(b.slug || '').replace(/^bn\//, ''); return BLOCKED_BN.get(k) || (/ব্লাভাৎস্কি/.test((b.agents || []).map((a) => a.name).join(' ')) ? 'Blavatsky: theosophy and occultism' : ''); }
  const title = b.title || '';
  const names = (b.agents || []).map((a) => a.sort || a.name || '').join('; ');
  // Dante: the Inferno (and any complete Divine Comedy) degrades the Prophet; Purgatory and Paradise alone stay.
  if (/dante/i.test(names) && /inferno|\bhell\b|vision of hell|divine comedy|divina commedia/i.test(title) && !/purgator|paradis/i.test(title)) return 'Dante: the Inferno degrades the Prophet (canto 28)';
  if (/case for india|fabian essays/i.test(title)) return '';
  if (TITLE_RX.test(title)) return 'title';
  if (AUTHOR_RX.test(`${names} ${title}`)) return 'author';
  if (KEEP_AUTHOR_RX.test(names)) return '';
  const subj = (b.subjects || []).map((x) => String(x).trim());
  if (subj.some((x) => KEEP_RX.test(x)) || KEEP_RX.test(title)) return '';
  for (const x of subj) for (const rx of SUBJECT_RX) if (rx.test(x)) return 'subject: ' + x;
  return '';
}
