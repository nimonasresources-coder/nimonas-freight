import { get, currentUser } from './store.js';
import { esc } from './app.js';
const box = document.querySelector('[data-continue]');
const show = () => {
  const p = get('progress', 'quran');
  if (!p) return;
  box.hidden = false;
  box.innerHTML = `<a href="${p.href}">↺ ${esc(document.body.dataset.lang === 'bn' ? 'যেখানে থেমেছিলেন' : document.body.dataset.lang === 'ar' ? 'تابع القراءة' : 'Continue reading')}: ${esc(p.title)} ${p.s}:${p.a}</a>`;
};
show();
currentUser().then(show);
const form = document.querySelector('[data-quran-jump]');
const prefix = document.body.dataset.lang === 'en' ? '' : '/' + document.body.dataset.lang;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const s = form.elements.s.value, a = Math.max(1, Number(form.elements.a.value) || 1);
  location.href = `${prefix}/quran/${s}/#a${a}`;
});
