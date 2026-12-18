// Runs the search engine off the main thread, so typing and scrolling never freeze while the index loads.
import { search, searchFull, loadIndex } from './search.js';
self.onmessage = async ({ data }) => {
  const { id, fn, q, limit } = data;
  try {
    let res;
    if (fn === 'warm') { await loadIndex(); res = []; }
    else res = await (fn === 'full' ? searchFull(q, limit) : search(q, limit));
    // Send only what the pages display (the index's token arrays stay in the worker).
    self.postMessage({ id, res: res.map(({ type, title, sub, href, ext, score }) => ({ type, title, sub, href, ext, score })) });
  } catch (e) { self.postMessage({ id, err: String(e && e.message || e) }); }
};
