import { esc } from './app.js';
const form = document.querySelector('[data-filters]');
const out = document.querySelector('[data-results]');
const countEl = document.querySelector('[data-count]');
const more = document.querySelector('[data-more]');
const params = new URLSearchParams(location.search);
for (const [k, v] of params) if (form.elements[k]) form.elements[k].value = v;
const cat = await (await fetch('/data/catalog.json')).json();
let shown = 60, rows = [];
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
function apply() {
  const f = Object.fromEntries(new FormData(form));
  const q = norm(f.q || '');
  rows = cat.filter((b) =>
    (!f.cat || b.c.includes(f.cat)) && (!f.lang || b.l.includes(f.lang)) && (!f.fmt || b.f.includes(f.fmt)) &&
    (!f.type || b.ty === f.type) && (!f.rights || b.rt === f.rights) && (!f.src || b.o === f.src) &&
    (!q || norm(b.t + ' ' + b.a.map((x) => x[0]).join(' ') + ' ' + b.k.join(' ')).includes(q)));
  const auth = (b) => (b.a[0] ? b.a[0][0].split(' ').pop() : '~');
  rows.sort({ popular: (a, b) => (a.o === b.o ? b.p - a.p : 0) || a.t.localeCompare(b.t), title: (a, b) => a.t.localeCompare(b.t), author: (a, b) => auth(a).localeCompare(auth(b)), recent: (a, b) => b.y.localeCompare(a.y) || b.i.localeCompare(a.i), oldest: (a, b) => a.y.localeCompare(b.y) }[f.sort || 'popular']);
  shown = 60;
  render();
  history.replaceState(null, '', '?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString());
}
function render() {
  countEl.textContent = `${rows.length} matching record${rows.length === 1 ? '' : 's'}`;
  out.innerHTML = rows.slice(0, shown).map((b) => {
    const L = b.l.includes('bn') ? ' lang="bn"' : '';
    const img = b.cv ? `<img alt="" loading="lazy" data-cover src="https://www.gutenberg.org/cache/epub/${b.cv}/pg${b.cv}.cover.medium.jpg">` : '';
    return `<a class="book-card" href="/book/${b.s}/"><div class="cover${L ? ' cover-bn' : ''}" style="--h:${b.h}">${img}<span class="cover-t"${L}>${esc(b.t.split(':')[0].slice(0, 60))}</span><span class="cover-a"${L}>${esc(b.a[0]?.[0] || '')}</span></div><span class="bc-title"${L}>${esc(b.t.split(':')[0])}</span><span class="bc-author"${L}>${esc(b.a.filter((x) => !x[1]).map((x) => x[0]).join(', ') || 'Anonymous')}</span></a>`;
  }).join('');
  out.querySelectorAll('img[data-cover]').forEach((i) => i.addEventListener('error', () => i.classList.add('failed')));
  more.hidden = shown >= rows.length;
}
form.addEventListener('input', apply);
form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
more.addEventListener('click', () => { shown += 60; render(); });
apply();
