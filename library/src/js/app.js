// Shared behaviour on every page: theme toggles, language switch, menu,
// search suggestions, account link, cover fallbacks, save buttons, usage counts.
import { currentUser, set, remove, get, setting } from './store.js';

const html = document.documentElement;
for (const k of ['dark', 'contrast', 'lowbw']) {
  if (setting(k) === '1') html.classList.add(k);
}
if (setting('dark') === null && matchMedia('(prefers-color-scheme: dark)').matches) html.classList.add('dark');
if (navigator.connection && navigator.connection.saveData && setting('lowbw') === null) html.classList.add('lowbw');
document.querySelectorAll('[data-toggle]').forEach((b) => {
  const k = b.dataset.toggle;
  b.setAttribute('aria-pressed', html.classList.contains(k));
  b.addEventListener('click', () => {
    const on = html.classList.toggle(k);
    setting(k, on ? '1' : '0');
    b.setAttribute('aria-pressed', on);
  });
});

// Expose the header height so sticky bars sit right under it at every width.
const header = document.querySelector('.site-header');
const setH = () => html.style.setProperty('--header-h', header.offsetHeight + 'px');
setH();
addEventListener('resize', setH);
if ('ResizeObserver' in window) new ResizeObserver(setH).observe(header);
document.fonts?.ready.then(setH);

document.querySelector('[data-lang-select]')?.addEventListener('change', (e) => { location.href = e.target.value; });
const menu = document.querySelector('[data-menu]');
menu?.addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

// Covers: hide the remote image if it fails, leaving the typographic cover.
document.querySelectorAll('img[data-cover]').forEach((img) => {
  const fail = () => img.classList.add('failed');
  if (img.complete && img.naturalWidth === 0) fail();
  img.addEventListener('error', fail);
});

// Search suggestions
document.querySelectorAll('input[data-suggest]').forEach((input) => {
  let list, timer, sel = -1;
  const close = () => { list?.remove(); list = null; sel = -1; };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim();
      if (q.length < 2) return close();
      const { search } = await import('./search-client.js');
      const res = (await search(q, 8));
      close();
      if (!res.length) return;
      list = document.createElement('ul');
      list.className = 'suggest';
      list.setAttribute('role', 'listbox');
      const r = input.getBoundingClientRect();
      list.style.left = r.left + scrollX + 'px';
      list.style.top = r.bottom + scrollY + 'px';
      list.style.width = Math.max(r.width, 320) + 'px';
      list.innerHTML = res.map((d) => `<li><a role="option" href="${d.href}"${d.ext ? ' rel="noopener external"' : ''}><span class="kind">${d.type}</span>${esc(d.title)}<br><small class="muted">${esc(d.sub)}</small></a></li>`).join('');
      document.body.append(list);
    }, 120);
  });
  input.addEventListener('keydown', (e) => {
    if (!list) return;
    const items = [...list.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.setAttribute('aria-selected', i === sel));
    } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); location.href = items[sel].href; }
    else if (e.key === 'Escape') close();
  });
  input.addEventListener('blur', () => setTimeout(close, 200));
});

// Account link
currentUser().then((u) => {
  const a = document.querySelector('[data-account-link]');
  if (a && u) {
    const name = u.display_name || u.email.split('@')[0];
    a.textContent = '';
    const i = document.createElement('span'); i.className = 'acct-i'; i.setAttribute('aria-hidden', 'true'); i.textContent = (name.trim()[0] || '•').toUpperCase();
    const n = document.createElement('span'); n.className = 'acct-n'; n.textContent = name;
    a.append(i, n); a.classList.add('signed-in'); a.title = name; a.href = '/account/';
  }
  if (u && ['admin', 'editor', 'reviewer'].includes(u.role)) {
    const nav = document.querySelector('.main-nav');
    nav?.insertAdjacentHTML('beforeend', '<a href="/admin/">Admin</a>');
  }
});

// Save to My Library
document.querySelectorAll('[data-save]').forEach((b) => {
  const id = b.dataset.save;
  const paint = () => { const on = !!get('bookmark', 'book:' + id); b.textContent = on ? '★ Saved in My Library' : '☆ Save to My Library'; b.setAttribute('aria-pressed', on); };
  paint();
  b.addEventListener('click', () => {
    if (get('bookmark', 'book:' + id)) remove('bookmark', 'book:' + id);
    else set('bookmark', 'book:' + id, { type: 'book', title: b.dataset.title, href: b.dataset.href || `/book/${b.dataset.slug}/` });
    paint();
  });
});

// Anonymous usage counting (no personal identifiers): downloads, reads.
document.querySelectorAll('[data-track]').forEach((a) => a.addEventListener('click', () => {
  navigator.sendBeacon?.('/api/events', JSON.stringify({ event: a.dataset.track, resource: a.dataset.book }));
}));

export function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

// Phones: highlight the current tab in the bottom bar.
{
  const path = location.pathname.replace(/^\/(bn|ar)(?=\/)/, '');
  const tab = path === '/' ? 'home' : path.startsWith('/search') ? 'search' : /^\/(categories|category|browse)/.test(path) ? 'categories' : path.startsWith('/audiobooks') ? 'audiobooks' : path.startsWith('/library') ? 'library' : '';
  document.querySelector(`.tabbar [data-tab="${tab}"]`)?.setAttribute('aria-current', 'page');
}

// Press "/" anywhere to search (as on most large sites).
addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
  const q = document.querySelector('#bq') || document.querySelector('#hq');
  if (q && q.offsetParent !== null) { e.preventDefault(); q.focus(); q.select(); }
  else { e.preventDefault(); location.href = '/search/'; }
});

// Back-to-top button after scrolling down a long page.
{
  const up = document.querySelector('[data-to-top]');
  if (up) {
    let on = false;
    const check = () => { const want = scrollY > 1200; if (want !== on) { on = want; up.hidden = !want; } };
    addEventListener('scroll', check, { passive: true });
    up.addEventListener('click', () => { scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); document.querySelector('#main')?.focus({ preventScroll: true }); });
  }
}

// 404 page: explain Bangla books held back by the copyright check (scripts/lib/rights.mjs).
if (location.pathname.startsWith('/book/bn/')) document.querySelector('[data-bn-note]')?.removeAttribute('hidden');

// Phones: a shorter search hint that fits the box.
(() => {
  const mq = window.matchMedia('(max-width: 640px)');
  document.querySelectorAll('input[data-ph-short]').forEach((el) => {
    const long = el.placeholder;
    const set = () => { el.placeholder = mq.matches ? el.dataset.phShort : long; };
    set();
    mq.addEventListener ? mq.addEventListener('change', set) : mq.addListener(set);
  });
})();
