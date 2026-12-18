import { list, remove, currentUser } from './store.js';
import { esc } from './app.js';
const box = document.querySelector('[data-my-library]');
async function render() {
  const u = await currentUser();
  const bm = list('bookmark'), prog = list('progress'), hist = list('history').slice(0, 20), jour = list('journey');
  box.innerHTML = `
<p class="notice">${u ? `Signed in as <b>${esc(u.email)}</b>. Your library is private and synced to your account.` : 'Saved on this device only. <a href="/account/">Create a free account</a> to sync across devices. You never need an account to read or download.'}</p>
<h2>Continue</h2>${prog.length ? `<ul>${prog.map((p) => `<li><a href="${p.value.href}">${esc(p.value.title)}${p.value.s ? ` ${p.value.s}:${p.value.a}` : p.value.pct != null ? ` (${Math.round(p.value.pct)}%)` : ''}</a></li>`).join('')}</ul>` : '<p class="muted">Nothing in progress yet.</p>'}
<h2>Saved</h2>${bm.length ? `<table class="table"><tbody>${bm.map((b) => `<tr><td><span class="kind">${esc(b.value.type)}</span></td><td><a href="${b.value.href}">${esc(b.value.title)}</a></td><td><button class="icon-btn" data-del="${esc(b.key)}">Remove</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Use ☆ on a book page or beside any ayah to save it here.</p>'}
<h2>Learning journeys</h2>${jour.length ? `<ul>${jour.map((j) => `<li><a href="${j.value.href}">${esc(j.value.title)}</a> · ${j.value.done.length}/${j.value.total} stages</li>`).join('')}</ul>` : '<p class="muted"><a href="/journeys/">Start a learning journey</a>.</p>'}
<h2>Reading history</h2>${hist.length ? `<ul>${hist.map((h) => `<li><a href="${h.value.href}">${esc(h.value.title)}</a> <span class="muted small">${new Date(h.at).toLocaleDateString()}</span></li>`).join('')}</ul>` : '<p class="muted">Books you open in the NIMONAS reader appear here.</p>'}`;
  box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { remove('bookmark', b.dataset.del); render(); }));
}
render();
