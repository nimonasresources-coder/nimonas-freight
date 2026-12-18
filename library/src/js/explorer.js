// Knowledge Explorer: radial topic map from real subject headings.
import { esc } from './app.js';
const data = await (await fetch('/data/explorer.json')).json();
const fields = document.querySelector('[data-fields]');
const svg = document.querySelector('[data-map]');
const detail = document.querySelector('[data-detail]');
fields.innerHTML = data.map((f, i) => `<button role="tab" data-i="${i}" aria-selected="false">${esc(f.name)} <small class="muted">${f.count}</small></button>`).join('');
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const wrap = (t, n = 18) => { const w = t.split(' '); const lines = ['']; for (const x of w) { if ((lines.at(-1) + ' ' + x).trim().length > n) lines.push(x); else lines[lines.length - 1] = (lines.at(-1) + ' ' + x).trim(); } return lines.slice(0, 3); };
function text(g, label, x, y) {
  const lines = wrap(label);
  lines.forEach((l, i) => { const t = el('text', { x, y: y + (i - (lines.length - 1) / 2) * 15 + 4, 'text-anchor': 'middle' }); t.textContent = l; g.append(t); });
}
function showTopic(f, t, node) {
  svg.querySelectorAll('.node.sel').forEach((n) => n.classList.remove('sel'));
  node?.classList.add('sel');
  if (t.link) { location.href = t.link; return; }
  detail.innerHTML = `<h2>${esc(t.name)}</h2><p class="muted">${t.count} title${t.count > 1 ? 's' : ''} in ${esc(f.name)}</p><ul>${t.books.map((b) => `<li><a href="/book/${b.s}/">${esc(b.t)}</a></li>`).join('')}</ul><p><a class="btn-outline" href="/browse/?cat=${f.slug}&q=${encodeURIComponent(t.name)}">All titles on this topic →</a></p>`;
}
function draw(i) {
  const f = data[i];
  fields.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
  svg.replaceChildren();
  const cx = 400, cy = 260, R = 190, n = f.topics.length;
  f.topics.forEach((t, k) => {
    const ang = (k / n) * Math.PI * 2 - Math.PI / 2;
    svg.append(el('line', { x1: cx, y1: cy, x2: cx + R * Math.cos(ang), y2: cy + R * Math.sin(ang) }));
  });
  const root = el('g', { class: 'node root' });
  root.append(el('circle', { cx, cy, r: 70 }));
  text(root, f.name, cx, cy);
  svg.append(root);
  f.topics.forEach((t, k) => {
    const ang = (k / n) * Math.PI * 2 - Math.PI / 2;
    const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
    const g = el('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': `${t.name}, ${t.count} titles` });
    g.append(el('circle', { cx: x, cy: y, r: 20 + Math.min(30, Math.sqrt(t.count) * 4) }));
    text(g, t.name, x, y);
    g.addEventListener('click', () => showTopic(f, t, g));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTopic(f, t, g); } });
    svg.append(g);
  });
  detail.innerHTML = `<p class="muted">Select a topic in the map.</p>`;
  history.replaceState(null, '', '#' + f.slug);
}
fields.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) draw(Number(b.dataset.i)); });
const start = Math.max(0, data.findIndex((f) => f.slug === location.hash.slice(1)));
draw(start);
