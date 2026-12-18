// On-demand book pages for the full Project Gutenberg English catalogue: /ebook/<id>/
// Data comes from static shards built by scripts/build.mjs (dist/data/eb/*). Only facts from
// Project Gutenberg's catalogue are shown; files are linked at gutenberg.org, never rehosted.
// The page shell and meta are read on every request (cheap, from static assets) so a page never
// references the hashed CSS/JS of an older build.
const shards = new Map();
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ROLE = { author: '', translator: 'translator', editor: 'editor', illustrator: 'illustrator', contributor: 'contributor' };

export async function onRequestGet({ params, request, env }) {
  const id = String(params.id || '');
  const url = new URL(request.url);
  const asset = (p) => env.ASSETS.fetch(new Request(url.origin + p));
  const notFound = async () => { const r = await asset('/404.html'); return new Response(r.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } }); };
  if (!/^\d{1,6}$/.test(id)) return notFound();
  if (!url.pathname.endsWith('/')) return Response.redirect(`${url.origin}/ebook/${id}/`, 301);
  const [meta, shell] = await Promise.all([asset('/data/eb/meta.json').then((r) => r.json()), asset('/data/eb/template.html').then((r) => r.text())]);
  const n = Number(id) % meta.shards;
  if (!shards.has(n)) shards.set(n, await (await asset(`/data/eb/${n}.json`)).json());
  const b = shards.get(n)[id];
  if (!b) return notFound();
  if (b.go) return Response.redirect(url.origin + b.go, 301); // featured titles have a static page

  const base = `https://www.gutenberg.org/ebooks/${id}`;
  const short = b.t.split(':')[0];
  const lead = b.a.find((x) => x[1] === 'author');
  const isText = b.ty === 'book';
  const formats = isText ? [
    ['READ ONLINE', 'HTML', `${base}.html.images`, 'btn-gold'],
    ['DOWNLOAD EPUB', 'EPUB', `${base}.epub3.images`, 'btn-outline'],
    ['DOWNLOAD KINDLE', 'Kindle (KF8)', `${base}.kf8.images`, 'btn-outline'],
    ['DOWNLOAD TXT', 'Plain text (UTF-8)', `${base}.txt.utf-8`, 'btn-outline'],
  ] : [];
  const actions = formats.map(([label, fmt, href, cls]) => `<a class="${cls}" href="${href}" rel="noopener external"${cls === 'btn-outline' ? ' download' : ''} data-track="${label.startsWith('READ') ? 'read' : 'download'}" data-book="pg-${id}">${label}<small>${esc(fmt)}</small></a>`).join('')
    + (isText ? `<a class="btn-outline" href="/read/?id=${id}" data-track="reader" data-book="pg-${id}">READ IN NIMONAS READER<small>font size, night mode, bookmarks</small></a>` : '')
    + `<a class="btn-ghost" href="${base}" rel="noopener external">VISIT ORIGINAL SOURCE<small>Project Gutenberg</small></a><button type="button" class="btn-ghost" data-save="pg-${id}" data-title="${esc(b.t)}" data-href="/ebook/${id}/">☆ Save to My Library</button>`;
  const people = b.a.map(([name, role, dates]) => `<a href="/search/?q=${encodeURIComponent(name)}">${esc(name)}</a>${dates ? ` <span class="muted">(${esc(dates)})</span>` : ''}${role !== 'author' ? ` <span class="role">${esc(ROLE[role] ?? role)}</span>` : ''}`).join('<br>') || 'Anonymous';
  const cat = meta.categories[b.c[0]] || { en: 'Books' };
  const q = encodeURIComponent(`${short}${lead ? ' ' + lead[0].split(' ').pop() : ''}`);
  const others = meta.others.map((o) => `<a class="chip" href="${o.tpl.replace('{q}', q)}" rel="noopener external nofollow">${esc(o.name)} ↗</a>`).join('');
  const hue = (Number(id) * 47) % 360;
  const body = `<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/category/${esc(b.c[0])}/">${esc(cat.en)}</a></li><li><span aria-current="page">${esc(short)}</span></li></ol></nav>
<article class="book-detail">
  <div class="bd-cover"><div class="cover lg" style="--h:${hue}" aria-hidden="true">${isText ? `<img alt="" fetchpriority="high" decoding="async" data-cover src="https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg">` : ''}<span class="cover-t">${esc(short.slice(0, 60))}</span><span class="cover-a">${esc(lead ? lead[0] : '')}</span></div></div>
  <div class="bd-main">
    <h1>${esc(b.t)}</h1>
    <p class="bd-authors">${people}</p>
    <div class="bd-actions">${actions}</div>
    <p class="muted small">Download links use Project Gutenberg's stable format URLs. No PDF is listed because Project Gutenberg does not publish one.</p>
    <dl class="meta">
      <dt>Language</dt><dd>${b.l.map((x) => (x === 'en' ? 'English' : esc(x))).join(', ')}</dd>
      <dt>Subjects</dt><dd>${b.s.map((s) => `<a href="/search/?q=${encodeURIComponent(s.split(' -- ')[0])}">${esc(s)}</a>`).join('<br>') || '—'}</dd>
      <dt>Categories</dt><dd>${b.c.map((c) => `<a href="${c === 'quran-islamic' ? '/quran/' : `/category/${esc(c)}/`}">${esc((meta.categories[c] || { en: c }).en)}</a>`).join(', ')}</dd>
      ${b.lc.length ? `<dt>LoC classification</dt><dd>${esc(b.lc.join(', '))}</dd>` : ''}
      <dt>Released on Project Gutenberg</dt><dd>${esc(b.i || '—')} <span class="muted small">(digital release date, not first publication)</span></dd>
      ${b.p ? `<dt>Downloads</dt><dd>${Number(b.p).toLocaleString('en')} <span class="muted small">in the last 30 days on gutenberg.org, as published by Project Gutenberg on ${esc(meta.popularity_fetched)}</span></dd>` : ''}
      <dt>Source</dt><dd><a href="${base}" rel="noopener">Project Gutenberg e-book #${id}</a></dd>
      <dt>Rights</dt><dd><b>Public domain in the USA</b>. Project Gutenberg releases works that are public domain in the United States. Check the copyright law of your country before downloading or redistributing. <a href="https://www.gutenberg.org/policy/license.html" rel="noopener">Licence</a>.</dd>
      <dt>Record</dt><dd class="muted small">From the Project Gutenberg catalogue (pg_catalog.csv). Catalogue built ${esc(meta.built)}.</dd>
    </dl>
  </div>
</article>
<section class="other-eds"><h2>Find other free editions</h2><p class="muted small">Search these legal free libraries for other editions, audiobooks or scans of this title. Results are on their sites; availability varies. <a href="/free-books-online/">More free-book websites →</a></p><p class="chips">${others}</p></section>
</div>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Book', name: b.t, url: `${url.origin}/ebook/${id}/`, inLanguage: b.l, author: b.a.filter((x) => x[1] === 'author').map((x) => ({ '@type': 'Person', name: x[0] })), about: b.s, isAccessibleForFree: true, sameAs: base, bookFormat: 'https://schema.org/EBook', license: 'https://www.gutenberg.org/policy/license.html' }).replace(/</g, '\\u003c')}</script>`;
  const title = `${short}${lead ? ' by ' + lead[0] : ''}: free EPUB, Kindle & online | NIMONAS LIBRARY`;
  const desc = `${b.t}${lead ? ', by ' + lead[0] : ''}. ${b.s.slice(0, 3).join('; ')}. Public domain in the USA; available free from Project Gutenberg.`.slice(0, 300);
  const html = shell.replaceAll('__ID__', id).replace(/__TITLE__/g, esc(title)).replace(/__DESC__/g, esc(desc)).replace('__BODY__', () => body);
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300, no-transform' } });
}
