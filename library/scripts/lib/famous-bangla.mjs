// Famous Bangla books, by author. Every author here died in 1965 or earlier, so their works are in the
// public domain in Bangladesh and India (life + 60 years). Kazi Nazrul Islam (d. 1976) is protected until 2037.
// A work links to the best edition in our library (matched by title and author on Bangla Wikisource);
// `ia` gives an old scan at Internet Archive (Digital Library of India / West Bengal Public Library Network)
// for works Wikisource does not have yet.
const W = (title, ia = null, note = null) => ({ title, ia, note });
export const FAMOUS_BANGLA = [
  { name: 'রবীন্দ্রনাথ ঠাকুর', en: 'Rabindranath Tagore', life: '1861–1941', match: 'রবীন্দ্রনাথ', works: [
    W('গোরা'), W('ঘরে বাইরে', 'in.ernet.dli.2015.453563', '1916 edition'), W('চোখের বালি', 'in.ernet.dli.2015.356730', 'first edition, 1902'), W('নৌকাডুবি'), W('শেষের কবিতা'), W('চতুরঙ্গ'), W('যোগাযোগ'), W('চার অধ্যায়'), W('রাজর্ষি'), W('বউ-ঠাকুরাণীর হাট', 'in.ernet.dli.2015.353660', 'first edition, 1883'), W('মালঞ্চ', 'dli.bengal.10689.16531', 'first edition, 1933'), W('দুই বোন'),
    W('গল্পগুচ্ছ'), W('গীতাঞ্জলি'), W('সোনার তরী'), W('মানসী'), W('চিত্রা'), W('বলাকা', 'in.ernet.dli.2015.339895'), W('কথা ও কাহিনী'), W('ক্ষণিকা'), W('নৈবেদ্য'), W('খেয়া'), W('শিশু ভোলানাথ'), W('পুনশ্চ'), W('সঞ্চয়িতা'),
    W('ডাকঘর'), W('রক্তকরবী', 'dli.ministry.26741', 'first edition, 1926'), W('অচলায়তন', 'dli.bengal.10689.8123', 'first edition, 1911'), W('বিসর্জন', 'in.ernet.dli.2015.354637', '1931 edition'), W('রাজা ও রাণী'), W('চিত্রাঙ্গদা'), W('জীবনস্মৃতি'), W('ছেলেবেলা', 'chelebela-rabindranath-tagore', '1940 edition'),
    W('সহজ পাঠ', 'in.ernet.dli.2015.340029', 'part 4, 1940'), W('চণ্ডালিকা', 'in.ernet.dli.2015.352696'), W('তাসের দেশ', 'in.ernet.dli.2015.457916', 'first edition, 1933'), W('তিন সঙ্গী', 'in.ernet.dli.2015.340266', 'first edition, 1940'), W('প্রভাত সঙ্গীত', 'in.ernet.dli.2015.315881'), W('শেষ লেখা'), W('লিপিকা'), W('সে'), W('গল্পসল্প'), W('রাশিয়ার চিঠি'), W('সভ্যতার সংকট'), W('ছিন্নপত্র'), W('মুক্তধারা'), W('ফাল্গুনী'), W('চিরকুমার সভা'), W('শেষরক্ষা'), W('গীতিমাল্য'), W('গীতালি'), W('পলাতকা'), W('পূরবী'), W('মহুয়া'), W('শ্যামলী'), W('নবজাতক'), W('সানাই'), W('আরোগ্য'), W('জন্মদিনে'), W('ছড়ার ছবি'), W('খাপছাড়া')] },
  { name: 'বঙ্কিমচন্দ্র চট্টোপাধ্যায়', en: 'Bankim Chandra Chattopadhyay', life: '1838–1894', match: 'বঙ্কিম', works: [
    W('দুর্গেশনন্দিনী'), W('কপালকুণ্ডলা'), W('মৃণালিনী'), W('বিষবৃক্ষ'), W('ইন্দিরা'), W('চন্দ্রশেখর'), W('রজনী'), W('কৃষ্ণকান্তের উইল'), W('রাজসিংহ'), W('আনন্দমঠ'), W('দেবী চৌধুরাণী'), W('সীতারাম'), W('কমলাকান্তের দপ্তর'), W('লোকরহস্য'), W('যুগলাঙ্গুরীয়'), W('রাধারাণী'), W('বিজ্ঞানরহস্য'), W('সাম্য'), W('মুচিরাম গুড়ের জীবনচরিত'), W('বিবিধ প্রবন্ধ')] },
  { name: 'শরৎচন্দ্র চট্টোপাধ্যায়', en: 'Sarat Chandra Chattopadhyay', life: '1876–1938', match: 'শরৎ', works: [
    W('দেবদাস'), W('শ্রীকান্ত'), W('পথের দাবী'), W('গৃহদাহ'), W('চরিত্রহীন'), W('পল্লীসমাজ'), W('দত্তা'), W('বড়দিদি'), W('বিরাজ বৌ'), W('পরিণীতা'), W('মেজদিদি'), W('বিন্দুর ছেলে'), W('নিষ্কৃতি'), W('শেষ প্রশ্ন'), W('দেনা পাওনা'), W('বামুনের মেয়ে'), W('চন্দ্রনাথ'), W('শুভদা'), W('বিপ্রদাস'),
    W('অরক্ষণীয়া', 'in.ernet.dli.2015.455985'), W('পণ্ডিতমশাই', 'dli.ministry.26578', 'first edition, 1914'), W('বৈকুণ্ঠের উইল', 'dli.ministry.25232', 'Gurudas Chatterji edition'),
    W('রামের সুমতি', 'dli.bengal.10689.23631', '1944 edition'), W('শরৎ-সাহিত্য-সংগ্রহ', 'in.ernet.dli.2015.456100', 'collected works'), W('নববিধান'), W('শেষের পরিচয়'), W('হরিলক্ষ্মী'), W('ছবি'), W('কাশীনাথ'), W('বিলাসী'), W('স্বামী'), W('নারীর মূল্য'), W('ষোড়শী')] },
  { name: 'মাইকেল মধুসূদন দত্ত', en: 'Michael Madhusudan Dutt', life: '1824–1873', match: 'মধুসূদন', works: [
    W('মেঘনাদবধ কাব্য'), W('তিলোত্তমাসম্ভব'), W('বীরাঙ্গনা'), W('ব্রজাঙ্গনা'), W('চতুর্দ্দশপদী'), W('কৃষ্ণকুমারী'), W('একেই কি বলে সভ্যতা'), W('বুড় সালিকের ঘাড়ে রোঁ'), W('শর্মিষ্ঠা', 'in.ernet.dli.2015.291920', 'first edition, 1863')] },
  { name: 'বিভূতিভূষণ বন্দ্যোপাধ্যায়', en: 'Bibhutibhushan Bandyopadhyay', life: '1894–1950', match: 'বিভূতিভূষণ', works: [
    W('পথের পাঁচালী'), W('অপরাজিত', 'in.ernet.dli.2015.298045'), W('চাঁদের পাহাড়'), W('ইছামতী'), W('অশনি সংকেত'), W('দৃষ্টিপ্রদীপ'), W('আরণ্যক', 'in.ernet.dli.2015.298127', '4th edition, 1951'), W('আদর্শ হিন্দু হোটেল', 'in.ernet.dli.2015.354819', '3rd edition'), W('মরণের ডঙ্কা বাজে', 'in.ernet.dli.2015.354165'), W('হীরা মানিক জ্বলে', 'dli.scoerat.2133hiramanikgale'),
    W('মেঘমল্লার', 'in.ernet.dli.2015.356857'), W('অভিযাত্রিক', 'in.ernet.dli.2015.303603'), W('তৃণাঙ্কুর', 'dli.bengal.10689.19323', 'first edition'), W('স্মৃতির রেখা'), W('দুই বাড়ি'), W('অথৈজল')] },
  { name: 'মানিক বন্দ্যোপাধ্যায়', en: 'Manik Bandopadhyay (Prabodh Kumar Bandyopadhyay)', life: '1908–1956', match: ['মানিক', 'প্রবোধকুমার'], works: [W('পদ্মানদীর মাঝি'), W('পুতুলনাচের ইতিকথা'), W('প্রাগৈতিহাসিক'), W('জননী'), W('চিহ্ন', 'dli.bengal.10689.6141', '1946 edition')] },
  { name: 'জীবনানন্দ দাশ', en: 'Jibanananda Das', life: '1899–1954', match: 'জীবনানন্দ', works: [W('রূপসী বাংলা'), W('ধূসর পাণ্ডুলিপি'), W('ঝরা পালক'), W('মহাপৃথিবী'), W('সাতটি তারার তিমির', 'in.ernet.dli.2015.301284', 'first edition, 1948')] },
  { name: 'বেগম রোকেয়া', en: 'Begum Rokeya', life: '1880–1932', match: 'রোকেয়া', works: [W('মতিচূর'), W('সুলতানার স্বপ্ন'), W('অবরোধবাসিনী'), W('পদ্মরাগ')] },
  { name: 'মীর মশাররফ হোসেন', en: 'Mir Mosharraf Hossain', life: '1847–1911', match: 'মশাররফ', works: [W('বিষাদ-সিন্ধু'), W('জমীদার দর্পণ'), W('গাজী মিয়াঁর বস্তানী'), W('উদাসীন পথিকের মনের কথা')] },
  { name: 'মোহাম্মদ নজিবর রহমান', en: 'Mohammad Najibur Rahman', life: '1860–1923', match: 'নজিবর', works: [W('আনোয়ারা', 'in.ernet.dli.2015.354036', '6th edition, 1916')] },
  { name: 'ঈশ্বরচন্দ্র বিদ্যাসাগর', en: 'Ishwar Chandra Vidyasagar', life: '1820–1891', match: 'বিদ্যাসাগর', works: [W('বর্ণপরিচয়'), W('বেতাল পঞ্চবিংশতি'), W('শকুন্তলা'), W('সীতার বনবাস'), W('ভ্রান্তিবিলাস'), W('কথামালা'), W('বোধোদয়')] },
  { name: 'দীনবন্ধু মিত্র', en: 'Dinabandhu Mitra', life: '1830–1873', match: 'দীনবন্ধু', works: [W('নীলদর্পণ'), W('সধবার একাদশী'), W('জামাই বারিক'), W('লীলাবতী')] },
  { name: 'প্যারীচাঁদ মিত্র', en: 'Peary Chand Mitra', life: '1814–1883', match: 'প্যারীচাঁদ', works: [W('আলালের ঘরের দুলাল')] },
  { name: 'কালীপ্রসন্ন সিংহ', en: 'Kaliprasanna Singha', life: '1841–1870', match: 'কালীপ্রসন্ন', works: [W('হুতোম প্যাঁচার নক্সা')] },
  { name: 'দ্বিজেন্দ্রলাল রায়', en: 'Dwijendralal Ray', life: '1863–1913', match: 'দ্বিজেন্দ্রলাল', works: [W('সাজাহান'), W('চন্দ্রগুপ্ত', 'in.ernet.dli.2015.299671'), W('মেবার পতন'), W('নূরজাহান'), W('দুর্গাদাস'), W('হাসির গান')] },
  { name: 'সুকুমার রায়', en: 'Sukumar Ray', life: '1887–1923', match: 'সুকুমার', works: [W('আবোল তাবোল'), W('হ য ব র ল'), W('খাই খাই')] },
  { name: 'উপেন্দ্রকিশোর রায়চৌধুরী', en: 'Upendrakishore Ray Chowdhury', life: '1863–1915', match: 'উপেন্দ্রকিশোর', works: [W('টুনটুনির বই'), W('ছেলেদের রামায়ণ'), W('ছেলেদের মহাভারত', 'dli.scoerat.3544chheledermahabharat')] },
  { name: 'দক্ষিণারঞ্জন মিত্র মজুমদার', en: 'Dakshinaranjan Mitra Majumder', life: '1877–1957', match: 'দক্ষিণারঞ্জন', works: [W('ঠাকুরমার ঝুলি', 'dli.scoerat.2596thakurmarjhulibanglarrupkatha')] },
  { name: 'ত্রৈলোক্যনাথ মুখোপাধ্যায়', en: 'Trailokyanath Mukhopadhyay', life: '1847–1919', match: 'ত্রৈলোক্যনাথ', works: [W('ডমরু চরিত'), W('কঙ্কাবতী', 'dli.bengal.10689.6992'), W('ভূত ও মানুষ', 'in.ernet.dli.2015.456331')] },
  { name: 'অবনীন্দ্রনাথ ঠাকুর', en: 'Abanindranath Tagore', life: '1871–1951', match: 'অবনীন্দ্রনাথ', works: [W('রাজকাহিনী'), W('বুড়ো আংলা'), W('শকুন্তলা'), W('ক্ষীরের পুতুল', 'khirerputul_202001')] },
  { name: 'প্রমথ চৌধুরী', en: 'Pramatha Chaudhuri', life: '1868–1946', match: 'প্রমথ', works: [W('বীরবলের হালখাতা'), W('চার-ইয়ারী কথা', 'dli.bengal.10689.3995')] },
  { name: 'রাজশেখর বসু (পরশুরাম)', en: 'Rajshekhar Basu (Parashuram)', life: '1880–1960', match: 'রাজশেখর', works: [W('গড্ডলিকা'), W('কজ্জলী'), W('হনুমানের স্বপ্ন ইত্যাদি গল্প')] },
  { name: 'স্বর্ণকুমারী দেবী', en: 'Swarnakumari Devi', life: '1855–1932', match: 'স্বর্ণকুমারী', works: [W('কাহাকে')] },
  { name: 'সুকান্ত ভট্টাচার্য', en: 'Sukanta Bhattacharya', life: '1926–1947', match: 'সুকান্ত', works: [W('ছাড়পত্র')] },
  { name: 'কায়কোবাদ', en: 'Kaykobad', life: '1857–1951', match: ['কায়কোবাদ', 'কাজেম'], works: [W('অশ্রু-মালা')] },
  { name: 'ইসমাইল হোসেন সিরাজী', en: 'Ismail Hossain Siraji', life: '1880–1931', match: 'সিরাজী', works: [W('অনল প্রবাহ'), W('রায়নন্দিনী')] },
];
