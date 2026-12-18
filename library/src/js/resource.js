// Detail page for resources managed in the admin panel (published only).
import { esc } from './app.js';
const box = document.querySelector('[data-resource]');
const id = new URLSearchParams(location.search).get('id');
const RIGHTS = { public_domain: 'Public domain', open_access: 'Open access', cc: 'Creative Commons', publisher_permission: 'Distributed with the publisher’s permission', external_only: 'Available at the original source only' };
const LABEL = { read: 'READ ONLINE', download: 'DOWNLOAD', audio: 'LISTEN TO AUDIOBOOK', video: 'WATCH VIDEO', external: 'VISIT ORIGINAL SOURCE' };
try {
  const r = await fetch('/api/resources/' + encodeURIComponent(id || ''));
  if (!r.ok) throw new Error('not found');
  const { item: x } = await r.json();
  document.title = `${x.title} | NIMONAS WORLD LIBRARY`;
  const rt = x.rights || {};
  box.innerHTML = `<article class="book-detail"><div class="bd-cover">${x.cover_url ? `<img src="${esc(x.cover_url)}" alt="" style="border-radius:6px">` : `<div class="cover lg" style="--h:200"><span class="cover-t">${esc(x.title)}</span><span class="cover-a">${esc(x.authors || '')}</span></div>`}</div>
<div class="bd-main"><h1>${esc(x.title)}</h1>${x.original_title ? `<p class="muted">${esc(x.original_title)}</p>` : ''}<p class="bd-authors">${esc(x.authors || '')}${x.translators ? `<br><span class="role">translator</span> ${esc(x.translators)}` : ''}${x.narrator ? `<br><span class="role">narrator</span> ${esc(x.narrator)}` : ''}</p>
<div class="bd-actions">${x.formats.map((f) => `<a class="${f.kind === 'download' ? 'btn-outline' : 'btn-gold'}" href="${esc(f.url)}" rel="noopener external" data-track="${f.kind}" data-book="${esc(x.id)}">${LABEL[f.kind]}${f.kind === 'download' && f.format ? ' ' + esc(f.format.toUpperCase()) : ''}<small>${esc(f.format || '')}${f.file_size ? ' · ' + esc(f.file_size) : ''}</small></a>`).join('')}</div>
${x.description ? `<p>${x.description_ai ? '<span class="badge">AI-generated description</span> ' : ''}${esc(x.description)}</p>` : ''}
${x.author_bio ? `<h2>About the author</h2><p>${esc(x.author_bio)}</p>` : ''}
<dl class="meta">${[['Type', x.type], ['Publisher', x.publisher], ['Year', x.year], ['Edition', x.edition], ['ISBN', x.isbn], ['Language', x.language], ['Original language', x.original_language], ['Subjects', x.subjects], ['Pages', x.page_count], ['Duration', x.duration], ['Level', x.difficulty]].filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}
<dt>Rights</dt><dd><b>${esc(RIGHTS[rt.status] || rt.status)}</b>${rt.cc_license ? ' (' + esc(rt.cc_license) + ')' : ''}${rt.license_url ? ` · <a href="${esc(rt.license_url)}" rel="noopener">licence</a>` : ''}${rt.attribution ? `<br>${esc(rt.attribution)}` : ''}${rt.verified_at ? `<br><span class="muted small">Rights verified ${new Date(rt.verified_at).toLocaleDateString()}</span>` : ''}</dd>
${rt.source_url ? `<dt>Source</dt><dd><a href="${esc(rt.source_url)}" rel="noopener">${esc(rt.institution || rt.source_url)}</a></dd>` : ''}</dl></div></article>`;
} catch {
  box.innerHTML = '<h1>Resource not found</h1><p>This resource is not published. <a href="/search/">Search the library</a>.</p>';
}
