import { search, searchFull } from './search-client.js';
import { esc } from './app.js';
const form = document.querySelector('[data-search-page]');
const out = document.querySelector('[data-search-results]');
const q = new URLSearchParams(location.search).get('q') || '';
form.elements.q.value = q;
async function run(query) {
  if (!query.trim()) { out.innerHTML = ''; return; }
  out.innerHTML = '<p class="muted">Searching…</p>';
  const [res, full] = await Promise.all([search(query, 80), searchFull(query, 60).catch(() => [])]);
  navigator.sendBeacon?.('/api/events', JSON.stringify({ event: 'search', query: query.slice(0, 120), results: res.length + full.length }));
  if (!res.length && !full.length) {
    out.innerHTML = `<p>No resources in the library match “${esc(query)}” yet.</p><p class="muted">We do not show results we do not have. Try fewer words, another spelling, or <a href="/browse/">browse by subject</a>. You can also <a href="/about/report/?type=suggest">suggest a free resource</a>.</p>`;
    return;
  }
  const fullHtml = full.length ? `<h2>More from the full Project Gutenberg catalogue <small class="muted">${full.length}</small></h2>${full.map((r) => `<div class="result"><h3><a href="${r.href}">${esc(r.title)}</a></h3><p class="muted">${esc(r.sub)}</p></div>`).join('')}` : '';
  const groups = {};
  for (const r of res) (groups[r.type] ||= []).push(r);
  out.innerHTML = `<p class="muted">${res.length + full.length} result${res.length + full.length > 1 ? 's' : ''}</p>` + Object.entries(groups).map(([type, items]) => `<h2${/[\u0980-\u09FF]/.test(type) ? ' lang="bn"' : ''}>${esc(type)}${items.length > 1 && /^[A-Za-z]/.test(type) ? 's' : ''} <small class="muted">${items.length}</small></h2>${items.map((r) => { const L = /[\u0980-\u09FF]/.test(r.title + r.sub) ? ' lang="bn"' : ''; return `<div class="result"><h3><a href="${r.href}"${L}${r.ext ? ' rel="noopener external"' : ''}>${esc(r.title)}</a>${r.ext ? ' <span class="wc-src">↗</span>' : ''}</h3><p class="muted"${L}>${esc(r.sub)}</p></div>`; }).join('')}`).join('') + fullHtml;
}
form.addEventListener('submit', (e) => { e.preventDefault(); const v = form.elements.q.value; history.replaceState(null, '', '?q=' + encodeURIComponent(v)); run(v); });
run(q);
