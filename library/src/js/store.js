// Personal data: kept in localStorage; synced to the account when signed in.
// kinds: bookmark, progress, history, journey, setting
const KEY = 'nwl:items';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (all) => localStorage.setItem(KEY, JSON.stringify(all));
let me = null;
let syncTimer = null;
const dirty = new Map();

export async function currentUser() {
  if (me !== null) return me;
  try {
    const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
    me = r.ok ? (await r.json()).user : false;
  } catch { me = false; }
  if (me) await pull();
  return me;
}

async function pull() {
  try {
    const r = await fetch('/api/me/items');
    if (!r.ok) return;
    const { items } = await r.json();
    const all = read();
    for (const it of items) {
      const k = it.kind + '|' + it.key;
      if (!all[k] || all[k].at < it.updated_at) all[k] = { kind: it.kind, key: it.key, value: it.value, at: it.updated_at, deleted: !!it.deleted };
      else if (all[k].at > it.updated_at) dirty.set(k, all[k]);
    }
    for (const [k, v] of Object.entries(all)) if (!items.find((i) => i.kind + '|' + i.key === k)) dirty.set(k, v);
    save(all);
    if (dirty.size) push();
  } catch {}
}

function push() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    if (!me || !dirty.size) return;
    const batch = [...dirty.values()].slice(0, 200);
    try {
      const r = await fetch('/api/me/items', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: batch }) });
      if (r.ok) batch.forEach((b) => dirty.delete(b.kind + '|' + b.key));
    } catch {}
  }, 800);
}

export function set(kind, key, value) {
  const all = read();
  const k = kind + '|' + key;
  all[k] = { kind, key: String(key), value, at: Date.now(), deleted: false };
  save(all);
  dirty.set(k, all[k]);
  if (me) push();
}
export function remove(kind, key) {
  const all = read();
  const k = kind + '|' + key;
  if (!all[k]) return;
  all[k] = { ...all[k], deleted: true, at: Date.now() };
  save(all);
  dirty.set(k, all[k]);
  if (me) push();
}
export function get(kind, key) {
  const it = read()[kind + '|' + key];
  return it && !it.deleted ? it.value : undefined;
}
export function list(kind) {
  return Object.values(read()).filter((i) => i.kind === kind && !i.deleted).sort((a, b) => b.at - a.at);
}
export function addHistory(key, value) {
  set('history', key, value);
  const h = list('history');
  h.slice(100).forEach((i) => remove('history', i.key));
}
export const setting = (k, v) => (v === undefined ? localStorage.getItem('nwl:s:' + k) : localStorage.setItem('nwl:s:' + k, v));
