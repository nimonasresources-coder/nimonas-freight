# NIMONAS LIBRARY web app

An installable web app (PWA) for **nimonaslibrary.com**. It runs in the browser, so you don't need the Play Store or App Store.
People open **https://nimonaslibrary.com/app/** and can use it straight away, or tap *Install* to put it on the phone's home screen or a computer's desktop.

## What it does
- **The whole catalogue in the app**: 68,668 books, the same count as the website. The 13,353 featured books (6,629 in Bangla) come from `/data/catalog.json`. The other 55,314 Project Gutenberg books load in the background from `/data/eb/titles.tsv`, and their details load from `/data/eb/<id % 400>.json` when opened. New books show up automatically.
- **Instant search** as you type. It handles English and Bangla, typos (`sherlok holms`), accents and synonyms (`Tagore` = `রবীন্দ্রনাথ`). You can filter by language and category and sort by popularity, A–Z or newest. Surahs are found too (`surah yasin`).
- **Home**: Bangla/English hero with search, Continue reading, Saved books, Today's picks (change daily), Most read classics, Bangla books, subjects, and Quran / Hadith / Tafsir.
- **Book page in the app**: cover, authors, subjects and rights. For Gutenberg books it has *Read in NIMONAS Reader*, Read online and EPUB / Kindle / TXT downloads. Bangla books link to their Wikisource read and download page. You can also Save, Share and see more by the same author or similar books.
- **My Library is shared with the website**: it uses the same storage (`nwl:items`) as the site. A book saved in the app shows in the site's My Library and the other way round. Reader progress shows up too, and signed-in users get it synced by the site's existing code.
- **Works offline**: after the first visit, search and browsing work without internet. Reading needs a connection.
- **Settings**: Bangla/English interface, Night mode, Data saver (no cover images), High contrast. These use the same settings keys as the site.
- **Install button** on Android and desktop Chrome/Edge, and Add-to-Home-Screen steps on iPhone.
- It uses the site's colours, fonts, logo and covers. It sends the same anonymous read/download counts the site already sends (`/api/events`). There are no new trackers.

## Files
```
app/index.html            app shell
app/app.css               styles (site design system)
app/app.js                router, views, search engine, storage
app/sw.js                 service worker, scope /app/ only (the website itself is never touched)
app/manifest.webmanifest  install info (name, icons, shortcuts)
app/icons/                logo + PNG icons (made by tools/make-icons.cjs)
deploy/_headers.snippet   cache headers to merge into the site's _headers
tools/dev-server.cjs      local preview server
```

## Put it live
1. Copy the `app/` folder into the **root** of the website's build output, so it is served at `/app/`.
2. Merge `deploy/_headers.snippet` into the site's existing `_headers` file. Don't replace that file.
3. Deploy, then open https://nimonaslibrary.com/app/.
4. Optional: add a "Get the app" link to the site's header or footer that points to `/app/`.

The app needs these existing site URLs: `/data/catalog.json`, `/data/categories.json`, `/data/surahs.json`, `/assets/fonts/*`, `/read/?id=`, `/book/<slug>/`.
If the site has a Content-Security-Policy, allow `img-src https://www.gutenberg.org` for covers. The site already loads covers from there.

## Preview locally
```
node tools/dev-server.cjs <folder with a copy of /data and /assets/fonts> 8080
# open http://localhost:8080/app/
```

## How it is deployed (live)
The app runs as a separate Cloudflare Worker, **`nimonas-library-app`**. It answers only `nimonaslibrary.com/app` and `nimonaslibrary.com/app/*`.
The website itself (Pages project `nimonas-world-library`) is not changed.
- Update after editing `app/`: `CLOUDFLARE_API_TOKEN=<token> bash deploy/worker/deploy.sh`. This bundles `app/` into one script and deploys it.
- Remove completely: Cloudflare dashboard → Workers & Pages → `nimonas-library-app` → delete. `/app/` then goes back to the site's 404.

## Book AI (free)
- **Ask about any book**: `https://nimonaslibrary.com/app/#/ask`. Every book page in the app also has an "Ask AI about this book" card with quick questions (what it is about, should I read it, themes, explain simply, similar books).
- Answers stream from `POST /app/api/book` in the same Worker (`deploy/worker/api.js`), using free Cloudflare Workers AI (Llama 3.3 70B, Llama 4 Scout backup, Llama 3.1 8B to spot the book in a question).
- Facts come from the library catalogue entry and Wikipedia (Bangla first for Bangla books), so the AI describes real books. Books named in an answer are matched to the catalogue and shown as "Read free in NIMONAS LIBRARY".
- English and Bangla (follows the app language or the question), read-aloud, copy, follow-up questions. Nothing is stored; 30 questions per 10 minutes per visitor.
- Deploy: `bash deploy/worker/deploy.sh` needs route permission on nimonaslibrary.com. Without it, upload the script only (keeps the existing routes): build with `node deploy/worker/build.cjs`, then `PUT /accounts/<id>/workers/scripts/nimonas-library-app` with metadata `{"main_module":"worker.js","bindings":[{"type":"ai","name":"AI"}]}`.
