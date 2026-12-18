// Modern Classics: famous books of 1900–1930 that are now free everywhere we serve.
// Rule: first published in 1930 or earlier (public domain in the USA by 2026), and the author
// (and any translator) died in 1965 or earlier (public domain in Bangladesh and India: life + 60).
// Checked against Project Gutenberg's catalogue, December 2026. `pg` is the e-book number.
const m = (title, bn, author, nat, died, year, genre, pg, why) => ({ title, bn, author, nat, died, year, genre, pg, why });
export const MODERN_CLASSICS = [
  m('The Great Gatsby', 'দ্য গ্রেট গ্যাটসবি', 'F. Scott Fitzgerald', 'American', 1940, 1925, 'Novel', 64317, 'The great American novel of wealth, longing and the Jazz Age.'),
  m('A Farewell to Arms', 'আ ফেয়ারওয়েল টু আর্মস', 'Ernest Hemingway', 'American', 1961, 1929, 'Novel', 75201, 'Love and war on the Italian front, by a Nobel laureate.'),
  m('The Sound and the Fury', 'দ্য সাউন্ড অ্যান্ড দ্য ফিউরি', 'William Faulkner', 'American', 1962, 1929, 'Novel', 75170, 'The fall of a Southern family, told in four voices.'),
  m('Mrs. Dalloway', 'মিসেস ড্যালোওয়ে', 'Virginia Woolf', 'British', 1941, 1925, 'Novel', 71865, 'One day in London, inside the minds of its people.'),
  m("Jacob's Room", 'জেকবস রুম', 'Virginia Woolf', 'British', 1941, 1922, 'Novel', 5670, "Woolf's first experimental novel."),
  m('The Maltese Falcon', 'দ্য মাল্টিজ ফ্যালকন', 'Dashiell Hammett', 'American', 1961, 1930, 'Detective novel', 77600, 'Sam Spade and the hunt for a priceless statuette: the classic detective novel.'),
  m('Winnie-the-Pooh', 'উইনি-দ্য-পু', 'A. A. Milne', 'British', 1956, 1926, "Children's", 67098, 'The bear of very little brain, loved by children everywhere.'),
  m('The House at Pooh Corner', 'দ্য হাউস অ্যাট পু কর্নার', 'A. A. Milne', 'British', 1956, 1928, "Children's", 73011, 'More Pooh, and the first appearance of Tigger.'),
  m('The Prophet', 'দ্য প্রফেট', 'Kahlil Gibran', 'Lebanese-American', 1931, 1923, 'Poetic essays', 58585, 'Wisdom on love, work, giving and death: one of the best-selling books ever.'),
  m('Siddhartha', 'সিদ্ধার্থ', 'Hermann Hesse', 'German-Swiss', 1962, 1922, 'Novel', 2500, "A young man's search for meaning, by a Nobel laureate (volunteer translation, public domain)."),
  m('Of Human Bondage', 'অব হিউম্যান বন্ডেজ', 'W. Somerset Maugham', 'British', 1965, 1915, 'Novel', 351, "Maugham's masterpiece about growing up and finding freedom."),
  m('The Moon and Sixpence', 'দ্য মুন অ্যান্ড সিক্সপেন্স', 'W. Somerset Maugham', 'British', 1965, 1919, 'Novel', 222, 'A man leaves everything to paint.'),
  m('The Home and the World', 'ঘরে বাইরে (ইংরেজি)', 'Rabindranath Tagore', 'Bengali', 1941, 1916, 'Novel', 7166, "Tagore's novel of love and the Swadeshi movement, in English."),
  m('Nationalism', 'ন্যাশনালিজম', 'Rabindranath Tagore', 'Bengali', 1941, 1917, 'Essays', 40766, "Tagore's lectures on nation, freedom and humanity."),
  m('Dubliners', 'ডাবলিনার্স', 'James Joyce', 'Irish', 1941, 1914, 'Short stories', 2814, 'Fifteen stories of ordinary life in Dublin.'),
  m('A Portrait of the Artist as a Young Man', 'আ পোর্ট্রেট অব দি আর্টিস্ট অ্যাজ আ ইয়াং ম্যান', 'James Joyce', 'Irish', 1941, 1916, 'Novel', 4217, "Joyce's novel of a young writer's awakening."),
  m('Heart of Darkness', 'হার্ট অব ডার্কনেস', 'Joseph Conrad', 'Polish-British', 1924, 1899, 'Novella', 219, 'A journey up the Congo River and into the darkness of empire.'),
  m('The Age of Innocence', 'দি এজ অব ইনোসেন্স', 'Edith Wharton', 'American', 1937, 1920, 'Novel', 541, 'Pulitzer Prize novel of old New York society.'),
  m('Main Street', 'মেইন স্ট্রিট', 'Sinclair Lewis', 'American', 1951, 1920, 'Novel', 543, 'Small-town America, by the first American Nobel laureate in literature.'),
  m('Arrowsmith', 'অ্যারোস্মিথ', 'Sinclair Lewis', 'American', 1951, 1925, 'Novel', 70875, 'A doctor and scientist torn between truth and success.'),
  m('The Thirty-Nine Steps', 'দ্য থার্টি-নাইন স্টেপস', 'John Buchan', 'Scottish', 1940, 1915, 'Thriller', 558, 'The first modern spy thriller.'),
  m('The Souls of Black Folk', 'দ্য সোলস অব ব্ল্যাক ফোক', 'W. E. B. Du Bois', 'American', 1963, 1903, 'Essays', 408, 'A founding work of the struggle for civil rights.'),
  m('The Waste Land', 'দ্য ওয়েস্ট ল্যান্ড', 'T. S. Eliot', 'British-American', 1965, 1922, 'Poetry', 1321, 'The most famous poem of the 20th century.'),
  m('This Side of Paradise', 'দিস সাইড অব প্যারাডাইস', 'F. Scott Fitzgerald', 'American', 1940, 1920, 'Novel', 805, "Fitzgerald's first novel, which made him famous overnight."),
];
