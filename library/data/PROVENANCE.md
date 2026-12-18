# Data provenance

## data/pg_catalog_extract.csv
Project Gutenberg's own catalogue format (`pg_catalog.csv`, columns `Text#, Type, Issued, Title, Language, Authors, Subjects, LoCC, Bookshelves`), covering e-book numbers 1–1254 (1,233 records).
The full, current file is published by Project Gutenberg at https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.
gutenberg.org could not be reached from the build environment, so this extract was taken from a copy of that file kept in a public GitHub repository; two independent copies were byte-identical. Only metadata is used; all links point to gutenberg.org.
**To expand to the full catalogue (~75,000 records):** download the official file from the URL above into this path and rebuild. No code changes are needed.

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
