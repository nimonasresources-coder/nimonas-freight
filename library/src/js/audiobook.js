// Audiobook player: chapter list, auto-advance, speed, sleep timer, skip buttons,
// and "continue where you stopped" (kept only in this browser's localStorage).
import { get, set, remove, list } from './store.js';

// Listening position is kept with the visitor's other progress (synced to their account when signed in).
const KEY = 'nimonas:ab';
const load = () => Object.fromEntries(list('progress').filter((i) => i.key.startsWith('ab:')).map((i) => [i.key.slice(3), i.value]));
const saveOne = (id, v) => set('progress', 'ab:' + id, v);
const dropOne = (id) => remove('progress', 'ab:' + id);
const clock = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

// Index page: offer the most recent unfinished audiobook.
const cont = document.querySelector('[data-ab-continue]');
if (cont) {
  const last = Object.values(load()).sort((a, b) => (b.at || 0) - (a.at || 0))[0];
  if (last && last.slug) {
    const a = document.createElement('a');
    a.className = 'btn-gold';
    a.href = `/audiobooks/${last.slug}/`;
    a.textContent = `▶ Continue: ${last.title} · chapter ${last.ch + 1}, ${clock(last.t)}`;
    cont.append(a);
    cont.hidden = false;
  }
}

const box = document.querySelector('[data-ab]');
if (box) {
  const id = box.dataset.ab;
  const audio = box.querySelector('[data-ab-audio]');
  const now = box.querySelector('[data-ab-now]');
  const items = [...box.querySelectorAll('[data-ab-ch]')];
  const speed = box.querySelector('[data-ab-speed]');
  const sleep = box.querySelector('[data-ab-sleep]');
  let ch = 0, sleepAt = 0, sleepEnd = false, lastSave = 0;

  const remember = () => {
    const t = audio.currentTime || 0;
    saveOne(id, { kind: 'audiobook', slug: box.dataset.slug, title: box.dataset.title, href: `/audiobooks/${box.dataset.slug}/`, ch, t, chapters: items.length, pct: Math.round((ch / items.length) * 100), at: Date.now() });
  };
  const mark = () => items.forEach((b, i) => { b.classList.toggle('on', i === ch); b.setAttribute('aria-current', i === ch ? 'true' : 'false'); });
  const go = (i, play = true, at = 0) => {
    if (i < 0 || i >= items.length) return;
    ch = i;
    const src = items[i].dataset.src;
    if (audio.getAttribute('src') !== src) audio.src = src;
    now.textContent = items[i].querySelector('.ab-t').textContent;
    mark();
    const start = () => { if (at) audio.currentTime = at; audio.playbackRate = Number(speed.value) || 1; if (play) audio.play().catch(() => {}); };
    if (at && audio.readyState < 1) audio.addEventListener('loadedmetadata', start, { once: true }); else start();
    if (play) remember();
  };

  items.forEach((b, i) => b.addEventListener('click', () => go(i)));
  box.querySelector('[data-ab-prev]').addEventListener('click', () => go(ch - 1));
  box.querySelector('[data-ab-next]').addEventListener('click', () => go(ch + 1));
  box.querySelector('[data-ab-back]').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
  box.querySelector('[data-ab-fwd]').addEventListener('click', () => { audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + 30); });

  const savedSpeed = localStorage.getItem(KEY + ':speed');
  if (savedSpeed) speed.value = savedSpeed;
  speed.addEventListener('change', () => { audio.playbackRate = Number(speed.value) || 1; localStorage.setItem(KEY + ':speed', speed.value); });
  audio.addEventListener('play', () => { audio.playbackRate = Number(speed.value) || 1; });

  sleep.addEventListener('change', () => {
    const v = Number(sleep.value);
    sleepEnd = v === -1;
    sleepAt = v > 0 ? Date.now() + v * 60000 : 0;
  });

  audio.addEventListener('timeupdate', () => {
    if (sleepAt && Date.now() >= sleepAt) { audio.pause(); sleepAt = 0; sleep.value = '0'; }
    if (Date.now() - lastSave > 5000 && !audio.paused) { lastSave = Date.now(); remember(); }
  });
  audio.addEventListener('pause', remember);
  audio.addEventListener('error', () => {
    if (box.querySelector('.ab-err')) return;
    const p = document.createElement('p');
    p.className = 'ab-err small';
    p.innerHTML = `This chapter could not load just now. Check your connection and press play again, or <a href="https://archive.org/details/${encodeURIComponent(id)}" rel="noopener external">open it on the Internet Archive ↗</a>.`;
    audio.after(p);
  });
  audio.addEventListener('playing', () => box.querySelector('.ab-err')?.remove());
  audio.addEventListener('ended', () => {
    if (sleepEnd) { sleepEnd = false; sleep.value = '0'; remember(); return; }
    if (ch + 1 < items.length) go(ch + 1);
    else dropOne(id);
  });

  // Media keys and lock-screen controls where the browser supports them.
  if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    const setMeta = () => { try { ms.metadata = new MediaMetadata({ title: now.textContent, artist: box.dataset.title, album: 'NIMONAS LIBRARY audiobooks', artwork: [{ src: `https://archive.org/services/img/${id}`, sizes: '180x180', type: 'image/jpeg' }] }); } catch { /* unsupported */ } };
    audio.addEventListener('play', setMeta);
    try {
      ms.setActionHandler('previoustrack', () => go(ch - 1));
      ms.setActionHandler('nexttrack', () => go(ch + 1));
      ms.setActionHandler('seekbackward', () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
      ms.setActionHandler('seekforward', () => { audio.currentTime += 30; });
    } catch { /* unsupported */ }
  }

  // Resume where this listener stopped last time (without auto-playing).
  const prev = get('progress', 'ab:' + id);
  if (prev && prev.ch < items.length) {
    go(prev.ch, false, prev.t);
    if (prev.ch || prev.t > 5) {
      const p = document.createElement('p');
      p.className = 'ab-resume small';
      p.textContent = `Welcome back: continue from chapter ${prev.ch + 1} at ${clock(prev.t)}. Press play.`;
      box.prepend(p);
    }
  } else mark();
}
