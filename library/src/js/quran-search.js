// Search the Quran: Arabic (vowel-insensitive), Bengali and English translations,
// and surah:ayah references such as 2:255.
import { esc } from './app.js';
const form = document.querySelector('[data-quran-search-page]');
const out = document.querySelector('[data-results]');
const lang = document.body.dataset.lang;
const prefix = lang === 'en' ? '' : '/' + lang;
const q0 = new URLSearchParams(location.search).get('q') || '';
form.elements.q.value = q0;
const stripAr = (t) => t.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
let cache;
async function load() {
  if (cache) return cache;
  const [surahs, plain] = await Promise.all([fetch('/data/surahs.json').then((r) => r.json()), fetch('/data/quran/search.json').then((r) => r.json())]);
  return (cache = { surahs, plain });
}
async function run(q) {
  q = q.trim();
  if (!q) return;
  out.innerHTML = '<p class="muted">Searching…</p>';
  const { surahs, plain } = await load();
  const ref = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
  if (ref) { location.href = `${prefix}/quran/${ref[1]}/#a${ref[2]}`; return; }
  const name = surahs.filter((s) => s.tr.toLowerCase().replace(/[^a-z]/g, '').includes(q.toLowerCase().replace(/[^a-z]/g, '')) && /[a-z]/i.test(q) || s.ar.includes(q));
  const isAr = /[\u0600-\u06FF]/.test(q);
  const hits = [];
  if (isAr) {
    const nq = stripAr(q);
    for (const [s, ayahs] of Object.entries(plain)) ayahs.forEach((t, i) => { if (stripAr(t).includes(nq)) hits.push([Number(s), i + 1]); });
  } else {
    const nq = q.toLowerCase();
    const field = /[\u0980-\u09FF]/.test(q) ? 'bn' : 'en';
    for (let s = 1; s <= 114 && hits.length < 300; s++) {
      const d = await (await fetch(`/data/quran/${s}.json`)).json();
      d.ayahs.forEach((a) => { if (a[field].toLowerCase().includes(nq)) hits.push([s, a.n, a[field]]); });
      if (s % 10 === 0) out.innerHTML = `<p class="muted">Searching… surah ${s} of 114</p>`;
    }
  }
  const nameHtml = name.length ? `<h2>Surahs</h2>${name.map((s) => `<p><a href="${prefix}/quran/${s.n}/">${s.n}. ${esc(s.tr)} <span lang="ar">${esc(s.ar)}</span></a></p>`).join('')}` : '';
  out.innerHTML = nameHtml + `<h2>${hits.length} ayah${hits.length === 1 ? '' : 's'}${hits.length >= 300 ? ' (first 300)' : ''}</h2>` + hits.slice(0, 300).map(([s, a, t]) => `<div class="result"><h3><a href="${prefix}/quran/${s}/#a${a}">${esc(surahs[s - 1].tr)} ${s}:${a}</a></h3>${t ? `<p>${esc(t.slice(0, 280))}</p>` : `<p class="ar" lang="ar" dir="rtl" style="font-size:1.5rem">${esc(plain[s][a - 1])}</p>`}</div>`).join('');
}
form.addEventListener('submit', (e) => { e.preventDefault(); history.replaceState(null, '', '?q=' + encodeURIComponent(form.elements.q.value)); run(form.elements.q.value); });
run(q0);
