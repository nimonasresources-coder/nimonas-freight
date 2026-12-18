// Ayah of the Day: chosen deterministically by date from the verified text.
import { esc } from './app.js';
const box = document.querySelector('[data-ayah-of-day]');
const lang = document.body.dataset.lang;
const day = Math.floor(Date.now() / 86400000);
const surahs = await (await fetch('/data/surahs.json')).json();
// Walk the ayahs in order, one per day, so the choice is transparent and repeatable.
const total = surahs.reduce((n, s) => n + s.v, 0);
let k = (day * 97) % total, s = 0;
while (k >= surahs[s].v) { k -= surahs[s].v; s++; }
const surah = surahs[s], a = k + 1;
const data = await (await fetch(`/data/quran/${surah.n}.json`)).json();
const ay = data.ayahs[k];
const tr = lang === 'bn' ? ay.bn : ay.en;
const label = lang === 'bn' ? 'আবু বকর যাকারিয়া (বাংলা অনুবাদ)' : 'Saheeh International (English translation)';
const p = lang === 'en' ? '' : '/' + lang;
box.innerHTML = `<p class="ar" lang="ar" dir="rtl">${esc(ay.ar)}</p>
${lang === 'ar' ? '' : `<p class="tr" lang="${lang === 'bn' ? 'bn' : 'en'}"><span class="tr-label">${label}</span>${esc(tr)}</p>`}
<p><a href="${p}/quran/${surah.n}/#a${a}">${esc(surah.tr)} ${surah.n}:${a} →</a></p>`;
