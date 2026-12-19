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
// A rotating list of complete, well-known ayahs (knowledge, hope, patience, mercy), one per day.
// Each is a full sentence on its own, so it is never shown out of context.
const PICKS = [[96, 1, 5], [20, 114], [39, 9], [2, 255], [94, 5, 6], [39, 53], [2, 286], [2, 152], [2, 186], [3, 139], [49, 13], [17, 24],
  [3, 190, 191], [16, 97], [29, 69], [35, 28], [58, 11], [2, 153], [14, 7], [21, 107], [28, 77], [30, 21], [41, 34], [59, 18], [64, 11],
  [93, 5], [10, 57], [17, 9], [2, 201], [57, 4], [4, 135], [5, 8], [6, 162], [33, 41], [55, 13]];
const [sn, a, b = a] = PICKS[day % PICKS.length];
const surah = surahs.find((x) => x.n === sn);
const data = await (await fetch(`/data/quran/${surah.n}.json`)).json();
const ays = data.ayahs.slice(a - 1, b);
const clean = (t) => String(t || '').replace(/^\s*\(\s*[\d০-৯]+\s*\)\s*/, '').replace(/\s*\[[\d০-৯]+\]/g, '');
const ay = { ar: ays.map((x) => x.ar).join(' ۝ '), en: ays.map((x) => clean(x.en)).join(' '), bn: ays.map((x) => clean(x.bn)).join(' ') };
const tr = lang === 'bn' ? ay.bn : ay.en;
const label = lang === 'bn' ? 'আবু বকর যাকারিয়া (বাংলা অনুবাদ)' : 'Saheeh International (English translation)';
const p = lang === 'en' ? '' : '/' + lang;
box.innerHTML = `<p class="ar" lang="ar" dir="rtl">${esc(ay.ar)}</p>
${lang === 'ar' ? '' : `<p class="tr" lang="${lang === 'bn' ? 'bn' : 'en'}"><span class="tr-label">${label}</span>${esc(tr)}</p>`}
<p><a href="${p}/quran/${surah.n}/#a${a}">${esc(surah.tr)} ${surah.n}:${a}${b > a ? '–' + b : ''} →</a></p>`;
