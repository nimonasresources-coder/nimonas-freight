// Ayah of the Day: chosen deterministically by date from the verified text.
import { esc } from './app.js';
import { list } from './store.js';

// Continue: the books and audiobooks this visitor was last reading or listening to.
{
  const strip = document.querySelector('[data-home-continue]');
  const items = list('progress').filter((i) => i.value && i.value.href && i.value.title).slice(0, 4);
  if (strip && items.length) {
    const L = document.body.dataset.lang;
    const word = (v) => v.kind === 'audiobook' ? (L === 'bn' ? `🎧 অধ্যায় ${v.ch + 1}/${v.chapters}` : L === 'ar' ? `🎧 الفصل ${v.ch + 1}` : `🎧 Chapter ${v.ch + 1} of ${v.chapters}`) : (L === 'bn' ? `📖 ${Math.round(v.pct || 0)}% পড়া হয়েছে` : L === 'ar' ? `📖 ${Math.round(v.pct || 0)}٪` : `📖 ${Math.round(v.pct || 0)}% read`);
    strip.querySelector('.cs-list').innerHTML = items.map(({ value: v }) => `<a class="cs-item" href="${esc(v.href)}"><span class="cs-t">${esc(v.title)}</span><span class="cs-m">${word(v)}</span><span class="cs-bar"><i style="width:${Math.min(100, Math.max(3, Math.round(v.pct || 0)))}%"></i></span></a>`).join('');
    strip.hidden = false;
  }
}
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
