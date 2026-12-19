// NIMONAS reader for public-domain HTML books (served via /api/read, sanitised server-side).
import { get, set, remove, addHistory, setting, currentUser } from './store.js';
import { esc } from './app.js';
const id = new URLSearchParams(location.search).get('id');
const root = document.querySelector('[data-reader]');
const body = root.querySelector('[data-r-body]');
const titleEl = root.querySelector('[data-r-title]');
const toc = root.querySelector('[data-r-toc]');
const find = root.querySelector('[data-r-find]');
const bar = root.querySelector('[data-r-progress]');
const key = 'book:pg-' + id;
let size = Number(setting('reader-size') || 1.15);
const applySize = () => { root.style.setProperty('--r-size', size + 'rem'); setting('reader-size', size); };
applySize();

if (!/^\d+$/.test(id || '')) {
  body.innerHTML = '<p>No book selected.</p>';
} else {
  try {
    const r = await fetch(`/api/read/gutenberg/${id}`);
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'unavailable');
    const book = await r.json();
    titleEl.textContent = book.title;
    document.title = `${book.title} | NIMONAS Reader`;
    body.innerHTML = book.html;
    body.insertAdjacentHTML('beforeend', `<hr><p class="muted small">Source: <a href="https://www.gutenberg.org/ebooks/${id}">Project Gutenberg e-book #${id}</a>. ${esc(book.rights || '')}</p>`);
    const heads = [...body.querySelectorAll('h1, h2, h3')];
    heads.forEach((h, i) => (h.id ||= 'h' + i));
    toc.innerHTML = '<h2>Contents</h2>' + (heads.length ? `<ol>${heads.map((h) => `<li style="margin-inline-start:${(Number(h.tagName[1]) - 1) * 12}px"><a href="#${h.id}">${esc(h.textContent.trim().slice(0, 90))}</a></li>`).join('')}</ol>` : '<p class="muted">No chapters found.</p>');
    toc.addEventListener('click', (e) => { if (e.target.closest('a')) toc.hidden = true; });
    const saved = get('progress', key);
    if (saved?.y) requestAnimationFrame(() => scrollTo(0, saved.y * (document.documentElement.scrollHeight - innerHeight)));
    addHistory(key, { title: book.title, href: `/read/?id=${id}` });
    let t;
    addEventListener('scroll', () => {
      const y = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.style.width = Math.min(100, y * 100) + '%';
      clearTimeout(t);
      t = setTimeout(() => set('progress', key, { title: book.title, href: `/read/?id=${id}`, y, pct: y * 100 }), 700);
    }, { passive: true });
    currentUser();
  } catch (e) {
    titleEl.textContent = 'Book unavailable';
    body.innerHTML = `<p>This book could not be loaded in the NIMONAS reader right now (${esc(e.message)}).</p><p><a class="btn-gold" href="https://www.gutenberg.org/ebooks/${id}">Open it at Project Gutenberg</a></p>`;
  }
}
const markBtn = root.querySelector('[data-r="mark"]');
const paintMark = () => { markBtn.textContent = get('bookmark', 'read:' + id) ? '★' : '☆'; };
paintMark();
root.querySelector('.reader-ctrl').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const a = b.dataset.r;
  if (a === 'bigger') { size = Math.min(2.2, size + 0.1); applySize(); }
  if (a === 'smaller') { size = Math.max(0.8, size - 0.1); applySize(); }
  if (a === 'theme') { const on = document.documentElement.classList.toggle('dark'); setting('dark', on ? '1' : '0'); }
  if (a === 'toc') toc.hidden = !toc.hidden;
  if (a === 'find') { find.hidden = !find.hidden; if (!find.hidden) find.querySelector('input').focus(); }
  if (a === 'mark') {
    if (get('bookmark', 'read:' + id)) remove('bookmark', 'read:' + id);
    else set('bookmark', 'read:' + id, { type: 'book position', title: `${titleEl.textContent} (${Math.round(parseFloat(bar.style.width) || 0)}%)`, href: `/read/?id=${id}` });
    paintMark();
  }
});
let hits = [], hi = 0;
find.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = find.querySelector('input').value.trim();
  body.querySelectorAll('mark.find').forEach((m) => m.replaceWith(m.textContent));
  body.normalize();
  hits = [];
  if (q.length < 2) return;
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (!re.test(n.data)) continue;
    re.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = re.exec(n.data))) {
      frag.append(n.data.slice(last, m.index));
      const mk = document.createElement('mark'); mk.className = 'find'; mk.textContent = m[0]; frag.append(mk); hits.push(mk);
      last = m.index + m[0].length;
    }
    frag.append(n.data.slice(last));
    n.replaceWith(frag);
    if (hits.length > 500) break;
  }
  hi = 0;
  find.querySelector('[data-r-hits]').textContent = hits.length ? `${hits.length} found · Enter for next` : 'Not found';
  hits[0]?.scrollIntoView({ block: 'center' });
});
find.querySelector('input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && hits.length && find.querySelector('input').value === find.dataset.last) { e.preventDefault(); hi = (hi + 1) % hits.length; hits[hi].scrollIntoView({ block: 'center' }); }
  find.dataset.last = find.querySelector('input').value;
});

// Focus mode on phones and tablets: scrolling down hides the bars, scrolling up or a tap on the text brings them back.
(() => {
  const mq = matchMedia('(max-width: 900px)');
  const doc = document.documentElement;
  let lastY = scrollY, ticking = false;
  const set = (on) => doc.classList.toggle('reading-focus', on && mq.matches && toc.hidden && find.hidden);
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, d = y - lastY;
      if (y < 140) set(false);
      else if (d > 6) set(true);
      else if (d < -10) set(false);
      lastY = y; ticking = false;
    });
  }, { passive: true });
  body.addEventListener('click', (e) => { if (!e.target.closest('a') && doc.classList.contains('reading-focus')) set(false); });
  root.addEventListener('click', (e) => { if (e.target.closest('[data-r]')) set(false); });
})();
