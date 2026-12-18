// Advertising spaces. Ads are sold directly (no ad networks, no tracking scripts): each ad is an image and
// a link, served from our own site. To place an ad, put the image in src/img/ads/ and fill in `ad` below;
// remove it (set back to null) when the booking ends. Empty spaces show an "Advertise here" panel.
//
// ad: { advertiser, href, alt, img, imgMobile?, until: 'YYYY-MM-DD' }  (img paths are under /assets/img/ads/)
// Ads never appear on Quran or Islamic pages, in the reader, or on account and admin pages.
export const AD_SLOTS = {
  'home-top':      { where: 'Home page, below the main entrance cards', where_bn: 'হোম পেজ, প্রধান অংশের ঠিক নিচে', size: [970, 250], mobile: [320, 250], ad: null },
  'home-mid':      { where: 'Home page, between the book shelves', where_bn: 'হোম পেজ, বইয়ের তাকগুলোর মাঝে', size: [728, 90], mobile: [320, 100], ad: null },
  'book':          { where: 'Every book page (over 68,000), under the Read and Download buttons', where_bn: 'প্রতিটি বইয়ের পাতা, পড়ুন ও ডাউনলোড বোতামের নিচে', size: [728, 90], mobile: [320, 100], ad: null },
  'bangla':        { where: 'Famous Bangla Books, Bangla collections and magazines pages', where_bn: 'বিখ্যাত বাংলা বই, বাংলা সংগ্রহ ও পত্রপত্রিকা পাতা', size: [728, 90], mobile: [320, 100], ad: null },
  'world-classics':{ where: '50 World Classics page, below the introduction', where_bn: 'বিশ্বসাহিত্যের ৫০ ক্লাসিক পাতা', size: [728, 90], mobile: [320, 100], ad: null },
  'listing':       { where: 'Category, collection, author and browse pages, above the list', where_bn: 'বিষয়, সংগ্রহ, লেখক ও ব্রাউজ পাতা', size: [728, 90], mobile: [320, 100], ad: null },
  'search':        { where: 'Search results page, above the results', where_bn: 'সার্চ ফলাফলের পাতা', size: [728, 90], mobile: [320, 100], ad: null },
  'sidebar':       { where: 'Book pages on wide screens, beside the book details', where_bn: 'বড় পর্দায় বইয়ের পাতার পাশে', size: [300, 250], mobile: null, ad: null },
};
