// NIMONAS reader for public-domain HTML books (served via /api/read, sanitised server-side).
import { get, set, remove, addHistory, setting, currentUser } from './store.js';
import { esc } from './app.js';
const id = new URLSearchParams(location.search).get('id');
const root = document.querySelector('[data-reader]');
const body = root.querySelector('[data-r-body]');
const titleEl = root.querySelector('[data-r-title]');
const toc = root.querySelector('[data-r-toc]');
const scrim = root.querySelector('[data-r-scrim]');
const find = root.querySelector('[data-r-find]');
const findInput = find.querySelector('input');
const hitsEl = find.querySelector('[data-r-hits]');
const bar = root.querySelector('[data-r-progress]');
const back = root.querySelector('[data-r-back]');
const doc = document.documentElement;
const key = 'book:pg-' + id;
const validId = /^\d+$/.test(id || '');

// Reading position as a fraction of the book, so it survives text-size changes and image loading.
const maxScroll = () => Math.max(1, doc.scrollHeight - innerHeight);
const fraction = () => Math.min(1, Math.max(0, scrollY / maxScroll()));
const goFraction = (f) => scrollTo(0, f * maxScroll());

let size = Number(setting('reader-size') || 1.15);
const applySize = (keep) => {
  const f = keep ? fraction() : null;
  root.style.setProperty('--r-size', size.toFixed(2) + 'rem');
  setting('reader-size', size);
  if (f !== null) requestAnimationFrame(() => goFraction(f));
};
applySize(false);

// Back: return to the page the reader came from on this site; otherwise go to the book's own page.
if (validId) back.href = `/ebook/${id}/`;
back.addEventListener('click', (e) => {
  let sameSite = false;
  try { sameSite = !!document.referrer && new URL(document.referrer).origin === location.origin && !document.referrer.includes('/read/'); } catch {}
  if (sameSite && history.length > 1) { e.preventDefault(); history.back(); }
});

// Panels
const closePanels = () => { toc.hidden = true; scrim.hidden = true; };
const openToc = () => { find.hidden = true; toc.hidden = false; scrim.hidden = false; toc.querySelector('a, button')?.focus({ preventScroll: true }); };
scrim.addEventListener('click', closePanels);
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePanels(); if (!find.hidden) closeFind(); } });

// In-book links (#chapter) scroll under the bars and add no history entries,
// so the Back button always leaves the book instead of stepping through chapters.
const jump = (hash) => {
  let t = null;
  try { const n = decodeURIComponent(hash.slice(1)); t = document.getElementById(n) || body.querySelector(`[name="${CSS.escape(n)}"]`); } catch {}
  if (!t) return false;
  t.scrollIntoView({ block: 'start' });
  return true;
};
root.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (jump(a.getAttribute('href'))) { e.preventDefault(); closePanels(); }
});

let bookTitle = '';
if (!validId) {
  titleEl.textContent = 'No book selected';
  body.innerHTML = '<p>No book selected. <a href="/browse/">Browse the library</a> or <a href="/search/">search for a book</a>.</p>';
} else {
  try {
    body.innerHTML = '<p class="muted r-loading">Opening the book…</p>';
    const r = await fetch(`/api/read/gutenberg/${id}`);
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'unavailable');
    const book = await r.json();
    bookTitle = book.title || 'Book';
    titleEl.textContent = bookTitle;
    titleEl.title = bookTitle;
    document.title = `${bookTitle} | NIMONAS Reader`;
    body.innerHTML = book.html;
    body.insertAdjacentHTML('beforeend', `<hr><p class="muted small">Source: <a href="https://www.gutenberg.org/ebooks/${id}" rel="noopener">Project Gutenberg e-book #${id}</a>. ${esc(book.rights || '')}</p><p class="r-end"><a class="btn-ghost" href="/ebook/${id}/">Back to the book page</a> <a class="btn-ghost" href="/library/">My Library</a></p>`);
    body.querySelectorAll('img').forEach((img) => { img.loading = 'lazy'; img.decoding = 'async'; });
    const heads = [...body.querySelectorAll('h1, h2, h3')].filter((h) => { const t = h.textContent.replace(/\s+/g, ' ').trim(); return t.length > 1 && !/^[\[{(]?\s*[0-9ivxlcdm]+\s*[\]})]?\.?$/i.test(t); });
    heads.forEach((h, i) => (h.id ||= 'h' + i));
    toc.innerHTML = `<div class="toc-head"><h2>Contents</h2><button type="button" class="toc-close" data-toc-close aria-label="Close contents">✕</button></div>` + (heads.length ? `<ol>${heads.map((h) => `<li style="margin-inline-start:${(Number(h.tagName[1]) - 1) * 12}px"><a href="#${esc(h.id)}">${esc(h.textContent.trim().replace(/\s+/g, ' ').slice(0, 90))}</a></li>`).join('')}</ol>` : '<p class="muted">No chapters found in this edition.</p>');
    toc.querySelector('[data-toc-close]').addEventListener('click', closePanels);

    // Resume where the reader stopped; re-apply while images settle, unless the reader has moved.
    const saved = get('progress', key);
    let userMoved = false;
    if (saved?.y > 0.002) {
      const restore = () => { if (!userMoved) goFraction(saved.y); };
      requestAnimationFrame(restore);
      setTimeout(restore, 600);
      setTimeout(restore, 1600);
      const stop = () => { userMoved = true; };
      ['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true }));
      const pct = Math.round(saved.y * 100);
      if (pct >= 1) {
        const note = document.createElement('p');
        note.className = 'r-resume'; note.setAttribute('role', 'status');
        note.innerHTML = `Welcome back: continuing at ${pct}%. <button type="button">Start from the beginning</button>`;
        note.querySelector('button').addEventListener('click', () => { userMoved = true; scrollTo(0, 0); note.remove(); });
        root.append(note);
        setTimeout(() => note.classList.add('out'), 5000);
        setTimeout(() => note.remove(), 5600);
      }
    }
    addHistory(key, { title: bookTitle, href: `/read/?id=${id}` });
    let t;
    const save = () => set('progress', key, { title: bookTitle, href: `/read/?id=${id}`, y: fraction(), pct: fraction() * 100 });
    const onScroll = () => {
      bar.style.width = (fraction() * 100).toFixed(2) + '%';
      clearTimeout(t);
      t = setTimeout(save, 600);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('pagehide', save);
    onScroll();
    currentUser();
  } catch (e) {
    titleEl.textContent = 'Book unavailable';
    const offline = !navigator.onLine;
    body.innerHTML = `<p>${offline ? 'You seem to be offline. Connect to the internet and try again.' : `This book could not be opened in the NIMONAS reader right now (${esc(e.message)}).`}</p><p><button type="button" class="btn-gold" data-retry>Try again</button> <a class="btn-ghost" href="https://www.gutenberg.org/ebooks/${id}" rel="noopener">Open it at Project Gutenberg</a></p>`;
    body.querySelector('[data-retry]').addEventListener('click', () => location.reload());
  }
}

// Toolbar
const markBtn = root.querySelector('[data-r="mark"]');
const paintMark = () => { const on = !!get('bookmark', 'read:' + id); markBtn.textContent = on ? '★' : '☆'; markBtn.setAttribute('aria-pressed', on); markBtn.title = on ? 'Saved in My Library' : 'Save to My Library'; };
paintMark();
const themeBtn = root.querySelector('[data-r="theme"]');
const paintTheme = () => themeBtn.setAttribute('aria-pressed', doc.classList.contains('dark'));
paintTheme();
const toast = (msg) => {
  let el = root.querySelector('.r-toast');
  if (!el) { el = document.createElement('p'); el.className = 'r-toast'; el.setAttribute('role', 'status'); root.append(el); }
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800);
};
root.querySelector('.reader-ctrl').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const a = b.dataset.r;
  if (a === 'bigger') { if (size >= 2.19) return toast('Largest text size'); size = Math.min(2.2, size + 0.1); applySize(true); toast(`Text size ${Math.round(size / 1.15 * 100)}%`); }
  if (a === 'smaller') { if (size <= 0.81) return toast('Smallest text size'); size = Math.max(0.8, size - 0.1); applySize(true); toast(`Text size ${Math.round(size / 1.15 * 100)}%`); }
  if (a === 'theme') { const on = doc.classList.toggle('dark'); setting('dark', on ? '1' : '0'); paintTheme(); toast(on ? 'Night mode' : 'Day mode'); }
  if (a === 'toc') { if (toc.hidden) openToc(); else closePanels(); }
  if (a === 'find') { if (find.hidden) openFind(); else closeFind(); }
  if (a === 'mark') {
    if (!validId) return;
    if (get('bookmark', 'read:' + id)) { remove('bookmark', 'read:' + id); toast('Removed from My Library'); }
    else { set('bookmark', 'read:' + id, { type: 'book position', title: `${bookTitle || titleEl.textContent} (${Math.round(fraction() * 100)}%)`, href: `/read/?id=${id}` }); toast('Saved in My Library'); }
    paintMark();
  }
});

// Search in this book
let hits = [], hi = 0, lastQ = '';
const prevBtn = find.querySelector('[data-f="prev"]');
const nextBtn = find.querySelector('[data-f="next"]');
const clearMarks = () => { body.querySelectorAll('mark.find').forEach((m) => m.replaceWith(m.textContent)); body.normalize(); hits = []; };
const show = () => {
  hits.forEach((m, i) => m.classList.toggle('cur', i === hi));
  hits[hi]?.scrollIntoView({ block: 'center' });
  hitsEl.textContent = hits.length ? `${hi + 1} / ${hits.length}${hits.length > 500 ? '+' : ''}` : (lastQ.length >= 2 ? 'Not found' : '');
  prevBtn.disabled = nextBtn.disabled = hits.length < 2;
};
function openFind() { closePanels(); find.hidden = false; doc.classList.remove('reading-focus'); findInput.focus(); findInput.select(); }
function closeFind() { find.hidden = true; clearMarks(); lastQ = ''; hitsEl.textContent = ''; prevBtn.disabled = nextBtn.disabled = true; }
const runSearch = () => {
  const q = findInput.value.trim();
  if (q === lastQ && hits.length) { hi = (hi + 1) % hits.length; return show(); }
  clearMarks(); lastQ = q; hi = 0;
  if (q.length < 2) { hitsEl.textContent = q ? 'Type 2 or more letters' : ''; prevBtn.disabled = nextBtn.disabled = true; return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    re.lastIndex = 0;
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
  show();
};
find.addEventListener('submit', (e) => { e.preventDefault(); runSearch(); });
findInput.addEventListener('search', () => { if (!findInput.value) { clearMarks(); lastQ = ''; show(); } });
find.addEventListener('click', (e) => {
  const f = e.target.closest('[data-f]')?.dataset.f;
  if (f === 'close') closeFind();
  if (f === 'next' && hits.length) { hi = (hi + 1) % hits.length; show(); }
  if (f === 'prev' && hits.length) { hi = (hi - 1 + hits.length) % hits.length; show(); }
});

// Focus mode on phones and tablets: scrolling down hides the bars, scrolling up or a tap on the text brings them back.
(() => {
  const mq = matchMedia('(max-width: 900px)');
  let lastY = scrollY, ticking = false;
  const focus = (on) => doc.classList.toggle('reading-focus', on && mq.matches && toc.hidden && find.hidden);
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, d = y - lastY;
      if (y < 140 || y >= maxScroll() - 4) focus(false);
      else if (d > 6) focus(true);
      else if (d < -10) focus(false);
      lastY = y; ticking = false;
    });
  }, { passive: true });
  body.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input')) return;
    if (getSelection()?.toString()) return;
    if (doc.classList.contains('reading-focus')) focus(false);
  });
  mq.addEventListener?.('change', () => focus(false));
})();
