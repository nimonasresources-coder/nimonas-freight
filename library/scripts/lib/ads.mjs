// Advertising spaces. Ads are sold directly (no ad networks, no tracking scripts): each ad is an image and
// a link, served from our own site. To place an ad, put the image in src/img/ads/ and fill in `ad` below;
// remove it (set back to null) when the booking ends. Empty spaces show an "Advertise here" panel.
//
// ad: { advertiser, href, alt, img, imgMobile?, until: 'YYYY-MM-DD', halal: true, approvedBy: 'name', approvedOn: 'YYYY-MM-DD' }
//     (img paths are under /assets/img/ads/)
// HALAL ONLY: only ads that are permissible in Islam and family-suitable (the full list is on /advertise/#halal).
// The build fails unless an ad has halal: true and the name and date of the person who checked the banner and its link.
// No ad networks (AdSense etc.), ever: they can show ads we have not checked.
// price: monthly price in Bangladeshi taka (BDT) shown on /advertise/. Change the numbers here and redeploy.
// AD_DISCOUNTS: longer bookings and non-profit rates, also shown on /advertise/.
// Ads never appear on Quran or Islamic pages, in the reader, or on account and admin pages.
export const AD_SLOTS = {
  'home-top':      { where: 'Home page, below the main entrance cards', where_bn: 'হোম পেজ, প্রধান অংশের ঠিক নিচে', size: [970, 250], mobile: [320, 250], price: 5000, ad: null },
  'home-mid':      { where: 'Home page, between the book shelves', where_bn: 'হোম পেজ, বইয়ের তাকগুলোর মাঝে', size: [728, 90], mobile: [320, 100], price: 3000, ad: null },
  'book':          { where: 'Every book page (over 68,000), under the Read and Download buttons', where_bn: 'প্রতিটি বইয়ের পাতা, পড়ুন ও ডাউনলোড বোতামের নিচে', size: [728, 90], mobile: [320, 100], price: 4000, ad: null },
  'bangla':        { where: 'Famous Bangla Books, Bangla collections and magazines pages', where_bn: 'বিখ্যাত বাংলা বই, বাংলা সংগ্রহ ও পত্রপত্রিকা পাতা', size: [728, 90], mobile: [320, 100], price: 3000, ad: null },
  'world-classics':{ where: '50 World Classics page, below the introduction', where_bn: 'বিশ্বসাহিত্যের ৫০ ক্লাসিক পাতা', size: [728, 90], mobile: [320, 100], price: 2000, ad: null },
  'listing':       { where: 'Category, collection, author and browse pages, above the list', where_bn: 'বিষয়, সংগ্রহ, লেখক ও ব্রাউজ পাতা', size: [728, 90], mobile: [320, 100], price: 2500, ad: null },
  'search':        { where: 'Search results page, above the results', where_bn: 'সার্চ ফলাফলের পাতা', size: [728, 90], mobile: [320, 100], price: 2000, ad: null },
  'sidebar':       { where: 'Book pages on wide screens, beside the book details', where_bn: 'বড় পর্দায় বইয়ের পাতার পাশে', size: [300, 250], mobile: null, price: 2500, ad: null },
};

export const AD_DISCOUNTS = [
  ['3 months', '10% off'],
  ['6 months', '15% off'],
  ['12 months', '25% off'],
  ['Schools, libraries and registered non-profits', '50% off'],
];
