import { get, set } from './store.js';
const ol = document.querySelector('[data-journey]');
const slug = ol.dataset.journey;
const state = get('journey', slug) || { done: [] };
ol.querySelectorAll('[data-step]').forEach((cb) => {
  cb.checked = state.done.includes(Number(cb.dataset.step));
  cb.addEventListener('change', () => {
    const s = new Set(state.done);
    cb.checked ? s.add(Number(cb.dataset.step)) : s.delete(Number(cb.dataset.step));
    state.done = [...s];
    set('journey', slug, { ...state, title: document.querySelector('h1').textContent, href: location.pathname, total: ol.querySelectorAll('[data-step]').length });
  });
});
