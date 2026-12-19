# NIMONAS LIBRARY: project document

*A Universe of Knowledge. Open to Everyone.*
Status as of 2026-12-18: **built and tested locally; not deployed.**

---

## 1. Audit of the existing environment

| Host | What it is (observed 2026-12-18) | Implication |
|---|---|---|
| `nimonas.com.bd`, `www.nimonas.com.bd` | Live e-commerce storefront ("NIMONAS: Little things, big difference"): Next.js behind Cloudflare, products and categories in Bangladeshi taka, apparently on the Boneek store platform (`nimonas.myboneek.com`) | **Do not replace the root domain.** It is an active shop. |
| `freight.nimonas.com.bd` | Static Cloudflare Pages site (NIMONAS Logistics freight enquiry) | Same Cloudflare account pattern; Pages is already in use. |
| `library.nimonas.com.bd` | An existing Cloudflare Pages project named `nimonas-library` (named in the earlier conversation). Its source was not available to this build. | **Back it up before deploying.** This project uses a different name (`nimonas-world-library`) so the first deploy cannot overwrite it. |

**Recommendation (challenging the brief):** serve the library at `library.nimonas.com.bd`, not the root domain. The root domain earns revenue as a shop, and a subdomain keeps the two products, their SEO and their failures separate. The shop can link to the library.

The DNS zone, Cloudflare account settings and the existing library project's contents could not be inspected: there are no Cloudflare credentials in this environment, and the dashboard needs a logged-in browser.

## 2. Architecture

```
                 ┌──────────────────────── Cloudflare (edge, CDN) ────────────────────────┐
 Browser ──────▶ │ Pages: static site (dist/)     Pages Functions: /api/*        D1 (SQLite) │
 (no account     │  · ~15,600 pre-rendered pages · auth & sessions             · users       │
  needed)        │  · JSON data for search,       · personal library sync       · resources   │
                 │    browse, Quran reader        · admin, rights workflow      · rights      │
                 │  · self-hosted fonts           · reports, usage tallies      · formats     │
                 │                                · reader proxy (sanitised)    · audit_log   │
                 └─────────────────────────────────────────────┬─────────────────────────────┘
                                                               │ links / streams (never rehosted)
                       gutenberg.org (books, covers) · everyayah.com (recitation) · sunnah.com · quran.com
```

- **Static first.** Every book, author, category, collection, journey and surah is a pre-rendered HTML page with canonical URLs, breadcrumbs, Open Graph data and schema.org markup. It is fast on slow connections, works without JavaScript for reading, and is crawlable.
- **Dynamic only where needed.** Accounts, sync, admin, reports and the reader proxy run as Pages Functions on D1.
- **Files are not stored in the database.** Book files stay at their legitimate source. Authorised uploads (later) belong in R2 object storage behind the CDN.
- **Build-time integrity gates.** The build refuses to run if the Quran data fails any check (§5).

## 3. Technology stack

| Layer | Choice | Why |
|---|---|---|
| Hosting/CDN | Cloudflare Pages | Already used for `freight.`; free static bandwidth; global CDN |
| API | Pages Functions (Workers runtime) | Same deploy, no servers |
| Database | Cloudflare D1 (SQLite) | Relational, migrations, built-in 30-day point-in-time restore |
| Front end | Hand-written HTML/CSS/ES modules, no framework | Small pages (fast on 3G); nothing to keep patched |
| Build | Node.js 22 script (`scripts/build.mjs`) | Generates every page from source data |
| Fonts | Literata, Inter, Noto Sans Bengali, Noto Naskh Arabic (OFL, self-hosted) | Correct Bengali and Arabic shaping; no third-party font requests |
| Tests | Node test script (API/content) + Playwright (browser) | Runs locally and in GitHub Actions |

## 4. Database design (D1): `migrations/0001_init.sql`

- `users` (email, PBKDF2-SHA256 hash and salt at 100,000 iterations, role: reader / editor / reviewer / admin)
- `sessions` (stores only the SHA-256 of the session token; 30-day expiry)
- `login_attempts` (rate limiting for login, sign-up and reports)
- `user_items` (private personal library: bookmarks, progress, history, journeys, settings; last write wins by timestamp)
- `resources` (full record per the brief: titles, people, publisher, year, edition, ISBN, languages, category, subjects, tags, description with an AI-generated flag, author bio, cover, pages, duration, difficulty, workflow status)
- `resource_formats` (many formats per resource: read / download / audio / video / external, plus link-check status)
- `rights` (one rights record per resource: status, CC licence, source and licence URLs, institution, attribution, commercial restrictions, verification time and reviewer)
- `reports` (copyright, metadata, broken link, harmful content, resource suggestions)
- `events` (anonymous daily tallies: downloads, reads, searches with zero results; no user ID or IP)
- `audit_log` (every staff action)

**Rules enforced server-side:** a download format is refused unless rights are public domain, open access, Creative Commons or publisher permission. Unknown rights can never be published. Publishing requires rights verified by a reviewer or admin. Editors cannot approve or publish. Duplicate ISBNs are refused (add formats to the existing profile instead). All URLs must be https.

## 5. Content sources and licensing

| Source | Used for | Terms | How |
|---|---|---|---|
| Project Gutenberg catalogue + RDF feed | 6,724 book records: the 6,000 most-downloaded English e-books (PG's published 30-day counts), Bengal/Bangla-related titles, and e-book numbers 1–1254 | Works public domain in the USA | Metadata indexed; files linked at gutenberg.org; popularity used only for ordering, shown with its source and date |
| Bangla Wikisource (official Wikimedia dump 2026-12-01) | 6,629 Bangla book editions by 2,252 writers, translators and editors; 665 with full typed text; 209 translations into Bangla | Public-domain or freely licensed works (Wikisource policy); licence tag kept per text | Metadata indexed; read at bn.wikisource.org; EPUB/PDF via ws-export only for texts tagged PD or CC |
| KFGQPC Hafs text via Quranpedia (dump 2026-09-30) | Displayed Arabic Quran text | Free for websites; credit when republished | Verbatim, credited |
| Tanzil Uthmani + simple-clean | Independent cross-check; vowel-free search; juz boundaries | CC BY 3.0, verbatim only | Verbatim |
| QuranEnc: Abu Bakr Zakaria (bn) v1.1.1, Saheeh International (en) v1.1.2 | Translations + translator notes | Republish verbatim with credit and version | Verbatim, credited with version |
| quran-json @ `6523a9a` | Packaging + checksums | CC BY-SA 4.0 | Pinned; SHA-256 verified each build |
| EveryAyah | Recitation (6 reciters) | No licence stated | Streamed from source only |
| Sunnah.com, Quran.com | Hadith collections, tafsir viewer | Linked | Outbound links |

**Quran integrity (verified on every build by `scripts/verify-quran.mjs`):** checksums for 7 files; 114 surahs and 6,236 ayahs; per-surah counts agree across three tables; a letter-by-letter cross-check of KFGQPC against Tanzil (14 residual differences, all hamza-seat or rub' el hizb spelling conventions between the two encodings, inspected by hand; the build fails above 60). The basmala appears as a header, not inside ayah 1, and never on Surah 9. The text is never machine-generated or edited.

**Decision made during the build:** the npm package `quran-json@3.1.2` was dropped after its maintainer deprecated it because it "ships translations without redistribution rights". The maintained dataset with recorded licences was used instead.

**Not hosted (by design):** hadith text (no source with clear redistribution terms was verified), recitation audio, book files, YouTube videos.

## 6. API (`functions/api/[[path]].js`)

| Method & path | Purpose |
|---|---|
| `POST /api/auth/register`, `login`, `logout`; `GET /api/auth/me` | Optional accounts (emails in `ADMIN_EMAILS` become admin on sign-up) |
| `GET/PUT /api/me/items` | Personal library sync |
| `POST /api/events` | Anonymous usage tallies |
| `POST /api/reports` | Copyright, metadata, broken-link, harmful-content reports and resource suggestions |
| `GET /api/resources[/id]` | Published managed resources |
| `GET /api/read/gutenberg/:id` | Reader: fetches the PG HTML edition, sanitises it (scripts, iframes, forms, event handlers, inline styles and javascript: links removed), caches it at the edge |
| `/api/admin/*` | Stats, resources CRUD, reports, audit log, staff roles |

Security: same-origin check on every state-changing request; `__Host-` cookie that is HttpOnly, Secure and SameSite=Lax; rate limits; a strict Content-Security-Policy (no inline scripts); HSTS; X-Frame-Options DENY; no third-party scripts.

## 7. Features

### Completed and tested
- Homepage: hero, multilingual search with suggestions, 20 category cards with measured counts, featured collections, learning journeys, recently added, Ayah of the Day and Book of the Day. All three languages (`/`, `/bn/`, `/ar/` RTL).
- 13,353 book pages: 6,724 from Project Gutenberg (READ ONLINE, DOWNLOAD EPUB, KINDLE and TXT, VISIT ORIGINAL SOURCE, READ IN NIMONAS READER) and 6,629 Bangla editions from Bangla Wikisource (READ ONLINE or VIEW SCANNED BOOK at Wikisource; DOWNLOAD EPUB/PDF only where the text carries a PD or CC tag). Author pages for everyone with 2+ records (others link to search, which keeps the site under Cloudflare Pages' 20,000-file limit); A–Z authors in English and a separate Bangla authors list; category pages with separate English and Bangla shelves; 10 collections, including Most Read on Project Gutenberg, Bangla Classics, Translated into Bangla, and Bengal & Bangla Literature in English. The rest of Project Gutenberg's English catalogue (55,315 more e-books, 68,127 books in total) is served on demand by `functions/ebook/[id].js` at `/ebook/<id>/` from small JSON shards in `dist/data/eb/`, listed in the sitemap and reachable from search (`searchFull` over `data/eb/titles.tsv`). A **Free Books Online** page (`/free-books-online/`) lists 14 legal free-book sites with their terms and sends a reader's search to each; every book page also has a "Find other free editions" box with the same links. A **Magazines & newspapers** section (`/magazines/`) lists 5,713 scanned issues of 21 Bangla periodicals and series (Prabasi, Sabuj Patra, Tattvabodhini Patrika, Samachar Darpan, Amrita Bazar Patrika, Jangipur Sambad, the Bangladesh Liberation War documents and others), linked for reading at Wikisource; periodicals with over 300 issues get one page per year. Browse adds a source filter and "most read first" sort; search ranks by match, then by PG downloads or Wikisource proofreading status.
- Browse with filters (keyword, category, language, format, type, rights) and sorting.
- Search: title, author, subject, transliteration-aware (fatiha → Al-Faatiha), typo tolerance, cross-language synonyms (Bengali and Arabic terms), honest empty state. Zero-result queries are logged for editors.
- Quran centre: 114 surahs × 3 languages (342 static pages), 30 juz index, jump to surah:ayah, translation switcher (Bengali / English / both / Arabic only), translator notes shown separately as commentary, Arabic font size, 6 reciters (controls appear only when audio actually loads), per-ayah bookmarks, continue-reading, Quran search (vowel-insensitive Arabic, Bengali, English, and references like 2:255), full source attribution on every page.
- Tafsir and Hadith directories (11 collections, 7 works) with bibliographic facts only; an Islamic books subject structure (24 subjects, honestly empty until rights are verified); a media page.
- NIMONAS reader for public-domain HTML books: font size, night mode, progress bar, table of contents, search within the book, bookmarks, resume position, history.
- My Library: saved items, progress, journeys and history, on the device without an account and synced to the account when signed in (device data merges on sign-up).
- Learning journeys (5) with progress; Knowledge Explorer (interactive topic map built from real subject headings).
- Admin panel: dashboard (catalogue size, workflow counts, downloads, reads, searches, failed searches, top resources), add and edit resources with multiple formats, rights record and verification, the 7-state workflow, reports queue, audit log, staff roles.
- SEO: canonical URLs, hreflang (en/bn/ar + x-default) where translations exist, sitemap index, robots.txt (internal search, admin, account and reader excluded), schema.org Book / Person / BreadcrumbList / WebSite + SearchAction, Open Graph image, noindex on empty categories and search results.
- Accessibility: skip link, labelled controls, keyboard-operable map and menus, focus styles, night mode, high-contrast mode, low-bandwidth mode (also turned on automatically with Save-Data), reduced-motion support, `lang`/`dir` on all Bengali and Arabic text.
- Link monitor (`scripts/check-links.mjs`): checks all 4,875 external URLs politely. Broken formats disappear from book pages at the next build. A failure to reach a site from our side is never recorded as "verified" or "broken".
- Backups: `scripts/backup-d1.sh` (SQL export) plus D1 Time Travel (30-day point-in-time restore).

### Pending (next phases, in priority order)
1. **Full Gutenberg catalogue** (~75k records): drop the official `pg_catalog.csv` into `data/` and rebuild. Above about 20k records, move search from the client index to D1 FTS5 or a search service.
2. **More sources** with source-specific rules: Open Library / Internet Archive (only items they mark as public or borrowable link-out), DOAB / OAPEN (open-access books, CC licences per item), OpenStax (CC BY textbooks), arXiv / PMC OA / DOAJ (papers), Wikisource (bn, ar, en). Each needs an importer that writes `resources` + `rights` rows; nothing is imported without a rights value.
3. **Bengali and Arabic book collections.** The current catalogue has none. Candidates: Bengali Wikisource, Project Gutenberg's Bengali titles, Arabic public-domain collections, and authorised publisher partnerships.
4. **Hadith text** once a source with explicit redistribution terms is confirmed. Grading only as attributed by named scholars.
5. Word-by-word Quran translation and more translations (QuranEnc offers many more under the same terms).
6. Audiobooks (LibriVox, public domain) and an educational video directory.
7. AI-assisted discovery ("why this is relevant"), always labelled, never for religious rulings.
8. Email newsletter, reader reviews and community lists (with moderation); password reset by email (needs an email provider).
9. Admin-managed categories and collections (currently defined in code).

## 8. Known limitations (honest list)
- **Nothing is deployed.** There are no Cloudflare credentials in this environment.
- **External links are untested from here.** The build environment's network blocks gutenberg.org, everyayah.com, sunnah.com and quran.com. Book links use Project Gutenberg's documented URL patterns; run the link monitor after deploying. The reader proxy was tested against a local fixture, not the live site.
- **Catalogue size:** 12,812 records (English and Bangla). No Arabic books beyond the Quran yet. Most Bangla Wikisource editions (5,274) are scans whose text is not yet proofread on Wikisource; they are labelled "Scanned pages". Bangla records have no cover images (typographic covers are generated). The Wikisource EPUB/PDF export links (ws-export.wmcloud.org) could not be tested from the build environment. Site size is near Cloudflare Pages' free-plan file limit (16,120 of 20,000 files; the English long tail is rendered on demand by a Pages Function so it adds only 403 files); growing further needs a paid plan or fewer static pages.
- **No PDF downloads.** Project Gutenberg does not publish PDFs, and the site does not invent them.
- **Project Gutenberg's robot policy** discourages automated access. The reader fetches one HTML file per book on demand and caches it. At scale, point `GUTENBERG_ORIGIN` at an official mirror or pre-load books into R2.
- **Search** is client-side over a 300 KB index: fine for this catalogue size, not for millions of records.
- **QuranEnc requires keeping translations current.** Re-check versions periodically.
- **No password reset yet** (needs an email service).

## 9. Testing results (2026-12-18, local `wrangler pages dev` with D1)
- `npm run build`: Quran gate passed (114 surahs, 6,236 ayahs, 7 checksums, 6,236 ayahs cross-checked, 14 orthographic residuals); about 15,600 indexable pages generated (15,714 files).
- `node tests/run.mjs`: **49 passed, 0 failed**. Covers auth and admin bootstrap, cookie flags, validation, rate limiting, CSRF refusal, sync merge rules, role enforcement, all rights and workflow rules, duplicate ISBN, audit trail, reports, anonymous events, stats, reader sanitisation, and Quran and SEO content assertions.
- `node tests/ui.cjs` (Chromium, desktop + Pixel 7): **33 passed, 0 failed, 0 console errors** (including CSP). Covers search suggestions, concept / typo / transliteration search, browse filters, Quran translation and notes switching, bookmarks, continue reading, jump, Arabic search, reference search, reader search and TOC, explorer, My Library, sign-up sync, admin dashboard / create / list, mobile overflow and menu, Bangla browse filter, Bangla book page, Bangla search, the Translated into Bangla collection, and popularity ranking.
- Bugs found and fixed during testing: duplicate module instances cancelled out toggles (menu, Save, theme); CSP blocked cover styles; desktop header wrapping; oversized sticky reader bar on mobile; sitemap dropped the Arabic homepage; admin save message lost.

## 10. Deployment instructions (not executed)

```bash
cd library
npm ci
npm run build                                   # Quran integrity gate + static site
npx wrangler login                              # or set CLOUDFLARE_API_TOKEN (Pages:Edit, D1:Edit)
npx wrangler d1 create nimonas-world-library    # copy the database_id into wrangler.toml
npx wrangler d1 migrations apply nimonas-world-library --remote
npx wrangler pages project create nimonas-world-library --production-branch main
npx wrangler pages secret put ADMIN_EMAILS --project-name nimonas-world-library   # your staff email(s)
npx wrangler pages deploy dist --project-name nimonas-world-library --branch preview   # preview URL first
# Bind D1 to the Pages project (dashboard: Settings > Functions > D1 bindings, name DB), if wrangler.toml binding is not picked up.
# After review: deploy with --branch main, then attach the custom domain library.nimonas.com.bd
# ONLY after backing up the existing "nimonas-library" project.
node scripts/check-links.mjs                    # then rebuild + redeploy to apply results
```

Before any later schema change: `scripts/backup-d1.sh`.

## 11. Operating costs (Cloudflare list prices; verify current pricing before committing)

| Item | Launch | Growth |
|---|---|---|
| Pages static hosting + bandwidth | Free | Free |
| Functions (Workers) | Free tier: 100k requests/day | Workers Paid ≈ US$5/month includes 10M requests |
| D1 | Free tier (5 GB, generous daily reads) | Usage-based, typically a few dollars/month at this scale |
| R2 (only when hosting authorised files) | Not used | ≈ US$0.015 per GB-month, no egress fees |
| Domain | Already owned | |
| **Total** | **US$0/month** | **≈ US$5–15/month** until traffic is very large |

There are no servers to patch and no paid search service at launch; the client-side index handles the current catalogue.

## Articles & Essays (/articles/)

Curated in `scripts/lib/articles.mjs`: famous essays and short, knowledge-rich books by topic (business, economics and
trade, shipping, literature, Islamic thought, philosophy, science, society), in English (Project Gutenberg, authors and
translators died before 1955) and Bangla (Bangla Wikisource, writers died in 1965 or earlier). It also links NIMONAS's
own trade, shipping, L/C and LME lessons on nimonas.net and free official publications (WTO, UNCTAD, ICC, World Bank...).
The build fails if a listed Gutenberg number or Bangla slug is not in the catalogue. Lessons and official reading are
added to the site search through `data/articles.json`.

## Advertising: halal only

Ads are sold directly; no ad networks. Only ads that are permissible in Islam and family-suitable are accepted (full
list on /advertise/#halal). The build fails unless each booked ad in `scripts/lib/ads.mjs` has `halal: true`,
`approvedBy` and `approvedOn`. Advertising enquiries must tick the halal-policy box (checked by the API as well).

## Free audiobooks (/audiobooks/)

- Source: LibriVox public-domain recordings in the Internet Archive's `librivoxaudio` collection. Audio and cover images load straight from archive.org; we store only metadata and chapter lists in `data/librivox_audiobooks.json`.
- Refresh the list by hand: `node scripts/fetch-audiobooks.mjs` (most-listened recordings plus a must-include list of essential works; one version per title).
- Rules in `scripts/lib/audiobooks.mjs`:
  - Copyright: keep only authors who died in 1965 or earlier, using dates from the Project Gutenberg catalogue, plus ancient and classic authors. A short list names modern authors who are missing from that catalogue. This keeps the books out of copyright in Bangladesh and India (60 years after the author's death), not only in the USA.
  - Content: erotica, the occult, alcohol-themed works, anti-religion works and other faiths' devotional recordings are left out of this curated collection.
- Each audiobook page has a chapter player (`src/js/audiobook.js`) with auto-advance, speed, sleep timer, skip buttons, lock-screen controls and "continue where you stopped", saved only in the visitor's browser. Book pages with a matching recording show a "Listen free" button.
- There are no Bangla audiobooks yet: LibriVox has no Bangla recordings, and only copyright-free recordings are listed.
- The site's slogan is **READ**, shown on the home page and in the footer.

## Content policy (/about/content-policy/)

- Rules: `scripts/lib/content-policy.mjs`. They are applied when the catalogue loads in `scripts/build.mjs`, so a book that is left out appears on no page, shelf, search index, data file or audiobook list. `dist/data/blocked-pg.json` lists the removed Gutenberg numbers, and the reader proxy (`functions/api`) refuses them.
- Left out:
  - works that attack or belittle Islam, the Quran or the Prophet ﷺ (every Islam-related title in the catalogue was checked by hand);
  - Dante's Inferno and complete editions of the Divine Comedy (Purgatory and Paradise alone stay);
  - atheist and anti-religion polemics;
  - erotica;
  - occult, magic, astrology and fortune-telling manuals;
  - books that promote alcohol;
  - the Bible (owner's decision, 2026-12-18): every edition and translation, including Bangla, plus Bible-story books and Bible commentaries and sermons;
  - Bahá'í scripture.
- Kept: respectful scholarship about Islam by non-Muslim writers, literature that only takes its story from the Bible (Paradise Lost, Ben-Hur), science and history books about the Bible, and critical studies of superstition.
- The build prints how many records were left out. Run `npm run build` and read the "Content policy:" line.

## Smooth experience

- Bottom tab bar on phones (Home, Search, Quran, Listen, My Library), back-to-top button, "/" to search.
- Pages change with a short fade where browsers support it (View Transitions); this is turned off for visitors who ask for reduced motion.
- Links are fetched in advance when the visitor hovers over or presses them (the `Speculation-Rules` header and `/speculation-rules.json`).
- The home page shows "Continue where you left off" for books and audiobooks. Audiobook positions are saved as `progress` items, so they sync to the visitor's account.

## Finding books: subcategories, aliases, sound-alike search

- `scripts/lib/subcategories.mjs`: subcategories per category (Novels, Poetry, Drama, …). Category pages show chips and split each subcategory into Bangla and English books; each subcategory has its own page `/category/<cat>/<sub>/`.
- `scripts/lib/aliases.mjs`: other names people type (Tao Te Ching / Dao De Jing, Banglish book and writer names such as "devdas", "pather panchali", "rabindranath"). Added to the search index only (field `x` in catalog.json).
- `src/js/search.js`: a sound-alike key (`phon`) so Banglish spellings like "shrikanto" or "anondomoth" still match.
- Audiobooks are up front: 2nd nav link, a "Listen free" pill in the home hero, the audiobook band right after the hero, and a 🎧 badge on book cards that have a recording.
- `/audiobooks/#bangla-youtube`: YouTube search links for public-domain Bangla classics only (FAMOUS_BANGLA authors, all died 1965 or earlier). Modern writers (Humayun Ahmed etc.) are under copyright and are not linked.
- Copyrighted translations (e.g. Stephen Mitchell's Tao Te Ching, 1988) are not added; the public-domain Legge translation (PG 216) and its LibriVox recording are.

## More audiobooks (Bangla shelf, famous-only rule)

- `node scripts/fetch-audiobooks.mjs` now fetches up to 1100 (+80) LibriVox recordings, with a longer MUST list (Tagore, Sarojini Naidu, Toru Dutt, Saadi, Gibran, Ibn Battuta, the best-known world classics).
- `loadAudiobooks` keeps the 650 most-listened recordings, and past that only famous writers or famous titles (`FAMOUS` in `scripts/lib/audiobooks.mjs`), so the list stays "famous and popular".
- `data/bangla_audiobooks.json`: hand-checked Bangla recordings on the Internet Archive (narrator released them under the Public Domain Mark, author died 60+ years ago). Currently Chander Pahar and five stories (Kabuliwala, Heshoram Hushiarer Diary, Dashur Kirti, Drighangchu, Porosh Pathor). Stories in the same item by authors still under copyright are left out. Before adding more, check both the recording's licence and the author's death year.
- New shelves: "Bangla & Bengal" (first) and "Islam & the Muslim World".

## Brand, Modern Classics, Islamic audiobooks

- Logo: the original open book on green, with no lights or flames (like a real book), centred (`src/img/favicon.svg`, inlined in the header); wordmark NIMONAS / LIBRARY in Inter. The only slogan is READ (home hero, share image). `src/img/og.png` and `icon-192/512.png` are rendered from the same SVG. Home hero keeps brand and READ on one line and the headline at two lines.
- Audiobook wording in Bangla: "অডিওবুক : শুনুন, বিনামূল্যে" (search also accepts অডিওবই).
- `/modern-classics/` (`scripts/lib/modern-classics.mjs`): famous books of 1900–1930 whose authors died in 1965 or earlier: free in the USA and in Bangladesh/India. Add a book each January as more become free; never add one whose author or translator died after 1965 (e.g. Christie, Remarque, Forster).
- `scripts/add-audiobooks.mjs id ...` adds hand-picked LibriVox recordings, marked `pinned` (always listed, kept by the fetcher). Used for the Islam shelf: al-Ghazali's Confessions, Ameer Ali's The Spirit of Islam, Ibn Tufayl's Hayy ibn Yaqzan, al-Mawardi (Arabic), Saadi, the Ajurrumiyyah. The LibriVox "Holy Koran" (Shakir translation) is left out: its copyright is unclear; Pickthall's translation is listed.
- `FAMOUS_BANGLA` now covers more of Rabindranath, Sarat Chandra, Bankim and Bibhutibhushan, using Digital Library of India scans at the Internet Archive where Wikisource has no copy.

## Reading rooms: Masters, Nobel, Mind & Self (December 2026)
- `scripts/lib/great-minds.mjs` holds three curated pages, rendered by the "Great minds" block in `scripts/build.mjs`:
  - `/masters/`: Rumi, Ghazali, Hafiz, Saadi, Iqbal, Jami, Nizami, Ferdowsi, Ibn Arabi, Hujwiri, Ibn Tufayl, Ibn Sina, Ibn Khaldun and al-Biruni.
  - `/nobel-laureates/`: laureates from 1902 to 1954, in prize order.
  - `/mind-and-self/`: a "What do you need today?" picker leading to calm, a purer heart, willpower, focus, the mind, and success.
- Copyright rule: the author and the translator died in 1965 or earlier, and the edition was published in 1930 or earlier. Leave out anything whose translator's death year is unknown, or later.
- How works are linked:
  - `pg` links to a book page on this site; the build stops if the number is missing or blocked.
  - `ia` links to an Internet Archive scan, using public DLI or university scans, never "lending library" (`…0000…`) items.
  - `ab` adds a "Listen" button that goes to the on-site audiobook.
- `yt` gives only a YouTube *search* link. We cannot vouch for single uploads, many of which are pirated, so single videos are never linked.
- 22 more LibriVox recordings are pinned with `scripts/add-audiobooks.mjs`:
  - Hafiz (Bell), Siddhartha, Quo Vadis, Hunger, Growth of the Soil, Nils, The Blue Bird, Yeats, The Man of Property, Main Street, Babbitt, Buddenbrooks, Jean-Christophe, Thais, The Waste Land, Emerson, Bergson, Smiles ×2, Bennett, and William James.
  - Pinned items are checked against LEAVE_OUT by title and author only.
- Content policy: Churchill's *The River War* and *The Malakand Field Force* were added to BLOCKED_PG, because both contain passages deriding Islam.
- Site fixes in the same round:
  - The header and the phone tab bar are solid, so content no longer shows through while scrolling.
  - The mobile footer and book-page meta are stacked.
  - Ayah of the Day uses curated complete passages.
  - Image URLs carry a content hash (`?v=`), so the new logo replaces the year-long cached one.
- `/world-literature/` (same file, `WORLD`): Tolstoy, Dostoevsky, Chekhov, Turgenev, Pushkin, Gogol, Gorky, Hugo, Dumas, Verne, Balzac, Flaubert, Zola, Homer, Cervantes, Goethe, the Thousand and One Nights, Heine, Ibsen, Andersen, the Grimms, Proust. Kafka is not linked (the only free English text is a modern translation whose status we cannot confirm). Fixed: the audiobook filter `christian` no longer drops Hans Christian Andersen.
- Kafka: Metamorphosis and The Trial (PG 5200, 7849) are David Wyllie's translations. Project Gutenberg distributes them as copyrighted works by his permission. The audiobook `metamorphosis_librivox` uses Ian Johnston's translation, which he also shared free.
- Orwell died in 1950, so his books are public domain in Bangladesh and India, but not in the USA.
  - They are linked out to Project Gutenberg Australia (`url` items, kind `ext`) and never hosted here. There is one DLI scan as well.
  - The environment allows the hosts gutenberg.net.au and www.fadedpage.com, so the links can be checked.

## Copyright rule site-wide, other languages, Great Ideas (December 2026)
- `scripts/lib/rights.mjs`: a book is shown only if every author, translator, contributor, compiler and adapter died in or before `LAST_DEATH_YEAR`.
  - The cutoff is the current year minus 61, so 1965 in 2026: Bangladesh Copyright Act 2023 and Indian law, life + 60.
  - Editors, illustrators and writers of introductions are not counted.
  - Applies to featured Gutenberg books, Bangla Wikisource, the long tail and other languages.
- Books held back by the rule:
  - They are left out of every page and search.
  - They are added to `data/blocked-pg.json`, so the reader and the API refuse them.
  - Former featured `/book/<slug>/` URLs 302 to `/about/rights/#y<year>`.
  - `/about/rights/` lists the rules and the best-known held books, grouped by the 1 January each becomes free. This is the public "rights verification" record.
  - The cutoff moves automatically each year, so a rebuild in January releases that year's books.
- `data/pg_catalog_other.csv.gz`:
  - Holds every non-English, non-Bangla text e-book on Project Gutenberg (16,495 records, from `gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz`).
  - The records join the on-demand `/ebook/<id>/` shards.
  - `/languages/` and `/languages/<code>/` list them: 30 languages, top 400 per language.
- `/great-ideas/` (`IDEAS` in great-minds.mjs) covers philosophy, science, economics and trade, business, and government, with audiobooks.
- Masters page links to the Hadith and Tafsir pages for Bukhari, Muslim, Nawawi, Tabari and Qurtubi.
