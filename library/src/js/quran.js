// Quran reader. The Arabic text in the page is never altered by script;
// script only toggles translations, notes, audio, bookmarks and progress.
import { get, set, remove, setting, currentUser } from './store.js';
import { esc } from './app.js';

const bar = document.querySelector('[data-reader-bar]');
const s = Number(bar.dataset.surah);
const pageLang = bar.dataset.lang;
const ayahsEl = document.querySelector('[data-ayahs]');
const trSel = bar.querySelector('[data-tr-select]');
const notesCb = bar.querySelector('[data-notes]');
const font = bar.querySelector('[data-font]');
const reciterSel = bar.querySelector('[data-reciter]');
const audio = document.querySelector('[data-audio]');
const playAll = bar.querySelector('[data-play-all]');
const prefix = pageLang === 'en' ? '' : '/' + pageLang;
let data = null;
const loadData = async () => (data ||= await (await fetch(`/data/quran/${s}.json`)).json());

const LABEL = { bn: 'বাংলা অনুবাদ: ড. আবু বকর মুহাম্মাদ যাকারিয়া', en: 'English translation: Saheeh International' };
const NOTE_LABEL = { bn: 'অনুবাদকের টীকা (ব্যাখ্যা; কুরআনের পাঠ নয়)', en: "Translator's notes (commentary, not Quran text)" };

// font size
font.value = setting('quran-font') || font.value;
const applyFont = () => { ayahsEl.style.setProperty('--ar-size', font.value + 'rem'); setting('quran-font', font.value); };
font.addEventListener('input', applyFont);
applyFont();

// translations + notes
const savedTr = setting('quran-tr-' + pageLang);
if (savedTr && [...trSel.options].some((o) => o.value === savedTr)) trSel.value = savedTr;
notesCb.checked = setting('quran-notes') === '1';
async function renderTr() {
  const mode = trSel.value;
  setting('quran-tr-' + pageLang, mode);
  setting('quran-notes', notesCb.checked ? '1' : '0');
  const staticPrimary = trSel.options[0].value;
  if (mode === staticPrimary && !notesCb.checked) {
    // the static HTML already holds this translation
    ayahsEl.querySelectorAll('.tr-dyn, .fn').forEach((e) => e.remove());
    ayahsEl.querySelectorAll('[data-tr]').forEach((e) => { e.hidden = mode === 'none'; });
    return;
  }
  const d = await loadData();
  const langs = mode === 'both' ? ['bn', 'en'] : mode === 'none' ? [] : [mode];
  ayahsEl.querySelectorAll('.ayah').forEach((el) => {
    const a = d.ayahs[Number(el.dataset.ayah) - 1];
    el.querySelectorAll('[data-tr], .tr-dyn, .fn').forEach((e) => (e.matches('[data-tr]') ? (e.hidden = true) : e.remove()));
    for (const l of langs) {
      el.insertAdjacentHTML('beforeend', `<p class="tr tr-dyn" lang="${l}">${langs.length > 1 ? `<span class="tr-label">${LABEL[l]}</span>` : ''}${esc(a[l])}</p>`);
      const note = a[l + 'n'];
      if (notesCb.checked && note) el.insertAdjacentHTML('beforeend', `<div class="fn" lang="${l}"><span class="fn-label">${NOTE_LABEL[l]}</span>${esc(note.replace(/<[^>]+>/g, ''))}</div>`);
    }
  });
}
trSel.addEventListener('change', renderTr);
notesCb.addEventListener('change', renderTr);
if (trSel.value !== trSel.options[0].value || notesCb.checked) renderTr();

// bookmarks
const surahName = document.querySelector('h1').textContent.trim();
ayahsEl.querySelectorAll('[data-bm]').forEach((b) => {
  const a = b.dataset.bm, key = `ayah:${s}:${a}`;
  const paint = () => { const on = !!get('bookmark', key); b.textContent = on ? '★' : '☆'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  paint();
  b.addEventListener('click', () => {
    get('bookmark', key) ? remove('bookmark', key) : set('bookmark', key, { type: 'ayah', title: `${surahName} ${s}:${a}`, href: `${prefix}/quran/${s}/#a${a}` });
    paint();
  });
});

// reading progress: remember the top-most visible ayah
let lastSaved = 0;
const io = new IntersectionObserver((entries) => {
  const vis = entries.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.ayah));
  if (!vis.length) return;
  const a = Math.min(...vis);
  if (Date.now() - lastSaved < 1500) return;
  lastSaved = Date.now();
  set('progress', 'quran', { s, a, title: surahName, href: `${prefix}/quran/${s}/#a${a}` });
}, { rootMargin: '-140px 0px -60% 0px' });
ayahsEl.querySelectorAll('.ayah').forEach((el) => io.observe(el));
currentUser();

// target highlight
const hash = () => {
  const el = location.hash && document.querySelector(location.hash);
  if (el) { el.classList.add('target'); el.scrollIntoView({ block: 'start' }); }
};
addEventListener('hashchange', hash);
hash();

// recitation (streamed from EveryAyah; controls appear only if audio loads)
reciterSel.value = setting('reciter') || reciterSel.value;
const pad = (n) => String(n).padStart(3, '0');
const urlFor = (a) => `https://everyayah.com/data/${reciterSel.value}/${pad(s)}${pad(a)}.mp3`;
let playing = 0, continuous = false;
function play(a, cont) {
  continuous = cont;
  playing = a;
  audio.src = urlFor(a);
  audio.play().catch(() => {});
  ayahsEl.querySelectorAll('.ayah.playing').forEach((e) => e.classList.remove('playing'));
  const el = document.getElementById('a' + a);
  el?.classList.add('playing');
  el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function probe() {
  const t = new Audio();
  t.preload = 'metadata';
  t.src = urlFor(1);
  t.addEventListener('loadedmetadata', () => {
    ayahsEl.querySelectorAll('[data-play]').forEach((b) => (b.hidden = false));
    playAll.hidden = false;
  }, { once: true });
  t.addEventListener('error', () => {
    ayahsEl.querySelectorAll('[data-play]').forEach((b) => (b.hidden = true));
    playAll.hidden = true;
  }, { once: true });
}
probe();
reciterSel.addEventListener('change', () => { setting('reciter', reciterSel.value); probe(); if (!audio.paused) play(playing, continuous); });
ayahsEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-play]');
  if (!b) return;
  const a = Number(b.dataset.play);
  if (playing === a && !audio.paused) { audio.pause(); return; }
  play(a, false);
});
playAll.addEventListener('click', () => {
  if (!audio.paused) { audio.pause(); playAll.textContent = playAll.dataset.label || playAll.textContent; return; }
  playAll.dataset.label ||= playAll.textContent;
  play(playing || 1, true);
});
audio.addEventListener('ended', () => {
  if (continuous && playing < Number(bar.dataset.verses)) play(playing + 1, true);
  else ayahsEl.querySelectorAll('.ayah.playing').forEach((e) => e.classList.remove('playing'));
});
audio.addEventListener('play', () => { playAll.textContent = '❚❚'; });
audio.addEventListener('pause', () => { playAll.textContent = playAll.dataset.label || '▶'; });
