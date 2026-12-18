// Free Books Online: search our catalogue and link the same query on each legal free-book site.
import { esc } from './app.js';
import { search, searchFull } from './search-client.js';
const form = document.querySelector('[data-free-search]');
const out = document.querySelector('[data-free-results]');
const sites = JSON.parse(document.getElementById('free-sites-data').textContent);
async function run(q) {
  if (!q.trim()) return;
  out.innerHTML = '<p class="muted">Searching…</p>';
  const [loc, full] = await Promise.all([search(q, 12), searchFull(q, 12).catch(() => [])]);
  const ours = loc.filter((r) => r.href.startsWith('/book/')).concat(full).slice(0, 15);
  const enc = encodeURIComponent(q.trim());
  out.innerHTML = `<section class="free-results"><h2>In NIMONAS LIBRARY <small class="muted">${ours.length}</small></h2>${ours.length ? `<ul class="plain">${ours.map((r) => `<li><a href="${r.href}">${esc(r.title)}</a> <span class="muted small">${esc(r.sub)}</span></li>`).join('')}</ul>` : '<p class="muted">No match in our catalogue.</p>'}
<h2>Search other free libraries</h2><p class="chips">${sites.map((s) => `<a class="chip" href="${s.tpl.replace('{q}', enc)}" rel="noopener external nofollow">${esc(s.name)} ↗</a>`).join('')}</p></section>`;
}
form.addEventListener('submit', (e) => { e.preventDefault(); const q = form.elements.q.value; history.replaceState(null, '', '?q=' + encodeURIComponent(q)); run(q); });
const q0 = new URLSearchParams(location.search).get('q');
if (q0) { form.elements.q.value = q0; run(q0); }
