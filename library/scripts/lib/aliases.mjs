// Other names people search for. Added to the search index only, never shown as a title.
// Keyed by title pattern (checked against English catalogue titles and audiobook titles).
export const TITLE_ALIASES = [
  [/tao te?h? king|tao te ching/i, 'tao te ching dao de jing daodejing laozi lao tzu lao tse taoism তাও তে চিং লাও জু'],
  [/^the art of war\b/i, 'art of war sun tzu sunzi sun zi যুদ্ধের কৌশল'],
  [/arabian nights|thousand and one nights|thousand nights/i, '1001 nights one thousand and one nights alf laylah alif laila আলিফ লায়লা আরব্য রজনী সহস্র এক আরব্য রজনী'],
  [/^the analects|sayings of confucius/i, 'analects confucius kongzi lunyu কনফুসিয়াস'],
  [/meditations/i, 'meditations marcus aurelius stoic stoicism'],
  [/wealth of nations/i, 'wealth of nations adam smith economics অর্থনীতি'],
  [/^the prince$/i, 'the prince machiavelli il principe'],
  [/origin of species/i, 'origin of species darwin evolution বিবর্তন'],
  [/gitanjali/i, 'gitanjali geetanjali tagore গীতাঞ্জলি রবীন্দ্রনাথ'],
  [/hai ebn yokdhan|awakening of the soul|hayy/i, 'hayy ibn yaqzan hai ibn yaqzan ibn tufail ibn tufayl'],
  [/secrets of the self/i, 'asrar e khudi asrar-i-khudi iqbal allama iqbal ইকবাল'],
  [/confessions of al ghazzali/i, 'ghazali al ghazali imam ghazali deliverance from error munqidh গাজ্জালি গাজালী'],
  [/robinson crusoe/i, 'robinson crusoe রবিনসন ক্রুসো'],
  [/gulliver/i, 'gulliver travels গালিভার'],
  [/sherlock holmes/i, 'sherlock holmes শার্লক হোমস detective'],
  [/pride and prejudice/i, 'pride and prejudice austen প্রাইড অ্যান্ড প্রেজুডিস'],
  [/les mis[eé]rables/i, 'les miserables hugo লা মিজারেবল'],
  [/war and peace/i, 'war and peace tolstoy যুদ্ধ ও শান্তি'],
  [/alice'?s adventures in wonderland/i, 'alice in wonderland lewis carroll অ্যালিস'],
  [/treasure island/i, 'treasure island stevenson ট্রেজার আইল্যান্ড'],
  [/moby[- ]dick/i, 'moby dick whale melville মবি ডিক'],
  [/hamlet/i, 'hamlet shakespeare হ্যামলেট'],
  [/romeo and juliet/i, 'romeo juliet shakespeare রোমিও জুলিয়েট'],
];

// Bangla writers: the spellings people type in English letters, and their Bangla names.
export const AUTHOR_ALIASES = [
  [/রবীন্দ্রনাথ/, 'rabindranath tagore thakur robindronath robi thakur rabi thakur'],
  [/শরৎচন্দ্র/, 'sarat chandra saratchandra sharat chandra sharatchandra chattopadhyay chatterjee shorotchondro'],
  [/বঙ্কিমচন্দ্র/, 'bankim chandra bankimchandra chattopadhyay chatterjee bongkim'],
  [/বিভূতিভূষণ/, 'bibhutibhushan bibhuti bhushan bandyopadhyay banerjee'],
  [/জীবনানন্দ/, 'jibanananda jibonanondo das jibanananda das'],
  [/রোকেয়া|রোকেয়া/, 'begum rokeya rokeya sakhawat hossain'],
  [/সুকুমার রায়|সুকুমার রায়/, 'sukumar ray roy'],
  [/মীর মশাররফ|মীর মোশাররফ/, 'mir mosharraf hossain mir musharraf'],
  [/মধুসূদন/, 'michael madhusudan dutt datta modhusudon'],
  [/বিদ্যাসাগর/, 'ishwar chandra vidyasagar iswarchandra bidyasagar'],
  [/উপেন্দ্রকিশোর/, 'upendrakishore ray chowdhury roy'],
  [/দীনবন্ধু মিত্র/, 'dinabandhu mitra'],
  [/কায়কোবাদ|কায়কোবাদ/, 'kaykobad kaikobad'],
  [/ইসমাইল হোসেন সিরাজী/, 'ismail hossain siraji'],
  [/গোলাম মোস্তফা/, 'golam mostofa mustafa'],
  [/মোজাম্মেল হক/, 'mozammel haque mojammel hoque'],
  [/প্রমথ চৌধুরী/, 'pramatha chaudhuri chowdhury'],
  [/অবনীন্দ্রনাথ/, 'abanindranath tagore thakur'],
  [/দ্বিজেন্দ্রলাল/, 'dwijendralal ray roy d l roy'],
  [/মানিক বন্দ্যোপাধ্যায়|মানিক বন্দ্যোপাধ্যায়/, 'manik bandyopadhyay banerjee'],
];

// Romanised words from a Bangla Wikisource slug ("pather-pachali-q111972731" -> "pather pachali").
export const slugWords = (slug) => String(slug || '').replace(/^bn\//, '').replace(/-(q\d+|h[0-9a-f]{6,})$/, '').replace(/-/g, ' ');

// Romanised names of famous Bangla books, checked against Bangla titles (start of title).
export const BN_TITLE_ALIASES = [
  [/^দেবদাস/, 'devdas debdas devdash'], [/^শ্রীকান্ত/, 'srikanta shrikanta srikanto shrikanto'],
  [/^পথের পাঁচালী/, 'pather panchali pother pachali'], [/^অপরাজিত/, 'aparajito aporajito'],
  [/^চাঁদের পাহাড়/, 'chander pahar chader pahar'], [/^আরণ্যক/, 'aranyak aronnok'],
  [/^বিষাদ.?সিন্ধু/, 'bishad sindhu bishad shindhu bishadsindhu'], [/^আনন্দমঠ/, 'anandamath anondomoth'],
  [/^কপালকুণ্ডলা/, 'kapalkundala kopalkundola'], [/^দুর্গেশনন্দিনী/, 'durgeshnandini'],
  [/^গোরা/, 'gora'], [/^চোখের বালি/, 'chokher bali'], [/^নৌকাডুবি/, 'noukadubi naukadubi'],
  [/^ঘরে বাইরে/, 'ghare baire ghore baire'], [/^গল্পগুচ্ছ/, 'galpaguchchha golpoguccho golpo guccho'],
  [/^গীতাঞ্জলি/, 'gitanjali geetanjali'], [/^সোনার তরী/, 'sonar tori sonar tari'],
  [/^পরিণীতা/, 'parineeta porinita'], [/^গৃহদাহ/, 'grihadaha grihodaho'], [/^চরিত্রহীন/, 'charitraheen choritrohin'],
  [/^পথের দাবী/, 'pather dabi pother dabi'], [/^পল্লীসমাজ/, 'pallisamaj polli somaj'], [/^দত্তা/, 'datta dotta'],
  [/^মেঘনাদবধ/, 'meghnad badh meghnadbadh kabya'], [/^আবোল তাবোল/, 'abol tabol'], [/^হযবরল|^হ য ব র ল/, 'ha ja ba ra la hojoborolo'],
  [/^সুলতানার স্বপ্ন/, 'sultana dream sultanas dream'], [/^মতিচূর/, 'motichur matichur'], [/^অবরোধবাসিনী/, 'abarodhbasini oborodhbashini'],
  [/^রূপসী বাংলা/, 'rupashi bangla rupasi bangla'], [/^বনলতা সেন/, 'banalata sen bonolota sen'],
  [/^পদ্মানদীর মাঝি/, 'padma nadir majhi podda nodir majhi'], [/^নীলদর্পণ/, 'nil darpan neel darpan'],
  [/^আনোয়ারা/, 'anowara anwara'], [/^ঠাকুরমার ঝুলি/, 'thakurmar jhuli thakumar jhuli'],
];
