// Search API for pages: uses a Web Worker when the browser supports module workers, else runs inline.
let worker, seq = 0;
const waiting = new Map();
function getWorker() {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL('./search-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); if (!w) return; waiting.delete(data.id); data.err ? w.reject(new Error(data.err)) : w.resolve(data.res); };
    worker.onerror = () => { worker = null; for (const w of waiting.values()) w.fallback(); waiting.clear(); };
  } catch { worker = null; }
  return worker;
}
const inline = (fn, q, limit) => import('./search.js').then((m) => (fn === 'full' ? m.searchFull(q, limit) : fn === 'warm' ? m.loadIndex().then(() => []) : m.search(q, limit)));
function call(fn, q, limit) {
  const w = getWorker();
  if (!w) return inline(fn, q, limit);
  return new Promise((resolve, reject) => {
    const id = ++seq;
    waiting.set(id, { resolve, reject, fallback: () => inline(fn, q, limit).then(resolve, reject) });
    w.postMessage({ id, fn, q, limit });
  });
}
export const search = (q, limit = 50) => call('main', q, limit);
export const searchFull = (q, limit = 40) => call('full', q, limit);
export const warm = () => call('warm');
