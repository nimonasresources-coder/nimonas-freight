# Data provenance

## data/pg_catalog_extract.csv and data/pg_popularity.json
Rows copied verbatim from Project Gutenberg's official catalogue, https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv (downloaded 2026-12-18; 79,769 records).
`pg_popularity.json` holds Project Gutenberg's own published figure, "downloads in the last 30 days", read from the `pgterms:downloads` field of its RDF feed, https://www.gutenberg.org/cache/epub/feeds/rdf-files.tar.bz2, on the date in the file.

Selection (`scripts/import/gutenberg.py`, 6,724 records):
* the 6,000 most-downloaded English text e-books by that 30-day figure;
* every text whose subjects or bookshelves mention Bengal, Bangla or Tagore;
* every record from the previous extract (e-book numbers 1–1254), so existing URLs keep working.

To refresh: download both feeds and run `python3 scripts/import/gutenberg.py pg_catalog.csv rdf-files.tar.bz2 6000`, then rebuild.

## data/pg_catalog_en.csv.gz

All English-language rows of Project Gutenberg's official `pg_catalog.csv` (written by `scripts/import/gutenberg.py`). Rows already in the featured set, and three rows titled "No title", are excluded from the on-demand catalogue. Download counts come from the same RDF feed as above.

## Free Books Online directory

`FREE_SITES` in `scripts/lib/directories.mjs`: 14 sites that offer books free and legally. Each entry states what the site offers and its terms; the site only links to them and copies nothing.

## data/bn_wikisource.json
Built by `scripts/import/bn-wikisource.py` from the official Wikimedia dump of Bangla Wikisource, https://dumps.wikimedia.org/bnwikisource/20261201/ (`pages-articles.xml.bz2`). The Wikisource API was not used: it rate-limits shared addresses.

* A record is a book edition listed on a Wikisource author page (namespace লেখক) and tied to a scanned edition (নির্ঘণ্ট index page): 6,088 editions, 2,060 people.
* Kept as given: the title written on the author page, each person's role (from the section heading: অনুবাদ → translator, সম্পাদ → editor), the year, the genre heading, the scan's proofreading status (Progress: V validated, T/C proofread, otherwise scan), and the licence template on the transcribed text (e.g. PD-India, PD-old, CC-BY-SA 4.0).
* Skipped: index pages that no author page lists (no attribution available), disambiguation pages, and scans marked as having a source-file problem (Progress L).
* Downloads (EPUB/PDF from Wikisource's own export tool, ws-export) are offered only for the 657 transcribed texts that carry a public-domain or Creative Commons tag. All other editions are linked for reading at bn.wikisource.org only.
* URL slugs use a simple Bengali→Latin transliteration and are for addresses only; titles and names are always shown in Bangla as written on Wikisource.

To refresh: `curl -s https://dumps.wikimedia.org/bnwikisource/latest/bnwikisource-latest-pages-articles.xml.bz2 | bzcat | python3 scripts/import/bn-wikisource.py YYYYMMDD`, then rebuild.

Second pass (same dump): scanned books that no author page lists are added from their own index page
(নির্ঘণ্ট namespace) — the Title, Author/Translator/Editor, Year, Publisher and wikidata_item fields
(240 records). When those fields are empty, the person is taken from the scan's file name, which Wikisource
names "Title - Author (Year)" (64 records, labelled on the book page); 237 records have no person recorded
and say so. "অজ্ঞাত" (unknown) is never shown as a name. Magazines, newspapers, multi-volume series and film
or publicity booklets (প্রচার পুস্তিকা) are not given book pages: they are listed under `periodicals`
(21 titles, 5,713 issues) and shown at /magazines/. Index pages marked as having a problem (L) are skipped.

## data/quran/
From the quran-json dataset, https://github.com/risan/quran-json, pinned to commit `6523a9ad3b73bb7e8cb3a9cdf0ea774b8bab3123` (CC BY-SA 4.0). `sources.json` records each file's original source, licence and SHA-256; `scripts/verify-quran.mjs` checks them on every build.

| File | Original source | Licence |
|---|---|---|
| qpc-hafs.json | King Fahd Glorious Quran Printing Complex, via Quranpedia.net dump 2026-09-30 | Quranpedia data licence (credit when republished) |
| tanzil-uthmani.json, tanzil-simple-clean.json, chapters.json | Tanzil Project | CC BY 3.0, verbatim only |
| bengali_zakaria.json | QuranEnc.com, Bengali translation by Dr. Abu Bakr Muhammad Zakaria, v1.1.1 | QuranEnc republishing conditions (verbatim, credit, version) |
| english_saheeh.json | QuranEnc.com, Saheeh International, v1.1.2 | QuranEnc republishing conditions |
| everyayah.json | EveryAyah reciter list | Links only; audio is never rehosted |

QuranEnc's conditions include keeping translations current. Check QuranEnc for newer versions periodically, update the pinned commit and rebuild.

## Old Bangla translations at Internet Archive (World Classics page)

In December 2026 we searched the metadata of all 55,380 Bangla-language texts at Internet Archive (the scrape API, `language:(Bengali OR ben)`), for the 50 World Classics and other famous works. We link (and do not rehost) only scans printed before 1900, or whose translator died in 1965 or earlier: 15 scans, mostly from the Digital Library of India and the West Bengal Public Library Network. Later translations (Tolstoy, Dostoevsky, Hugo, Dickens, Narendra Deb's Rubaiyat and others, made 1940–1965 by translators who died after 1965) are still protected in Bangladesh and India and are not linked.

## pg_catalog_other.csv.gz
Project Gutenberg's official catalogue feed (https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz), downloaded 2026-12-19. It keeps the text e-books whose language is neither English alone nor Bangla, and leaves out books already in pg_catalog_en.csv.gz or pg_catalog_extract.csv. The columns are the same as pg_catalog_en.csv.gz.
