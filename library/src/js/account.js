import { currentUser, get, set } from './store.js';
import { esc } from './app.js';
const box = document.querySelector('[data-account]');
const api = async (path, body) => {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
};
async function render() {
  const u = await currentUser();
  if (u) {
    const goal = get('setting', 'goal') || { books: '' };
    box.innerHTML = `<h1>Your account</h1><p>Signed in as <b>${esc(u.email)}</b>${u.role !== 'reader' ? ` · role: <b>${esc(u.role)}</b> · <a href="/admin/">Administration</a>` : ''}</p>
<form class="form" data-goal><label>Reading goal: books this year <input name="books" type="number" min="0" max="1000" value="${esc(goal.books)}"></label><button class="btn-outline">Save goal</button></form>
<p><a href="/library/">Open My Library →</a></p>
<button class="btn-ghost" data-logout>Sign out</button>`;
    box.querySelector('[data-goal]').addEventListener('submit', (e) => { e.preventDefault(); set('setting', 'goal', { books: e.target.elements.books.value }); e.target.querySelector('button').textContent = 'Saved'; });
    box.querySelector('[data-logout]').addEventListener('click', async () => { await api('/api/auth/logout'); location.reload(); });
    return;
  }
  box.innerHTML = `<h1>Sign in</h1><p class="muted">Optional. Browsing, reading and downloading never require an account. An account syncs your bookmarks, reading progress and lists across devices.</p>
<form class="form" data-auth><label>Email <input name="email" type="email" required autocomplete="email"></label><label>Password <input name="password" type="password" required minlength="10" autocomplete="current-password"></label>
<label data-name hidden>Display name (optional) <input name="display_name" maxlength="60"></label>
<div><button class="btn-gold" data-mode="login">Sign in</button> <button class="btn-ghost" type="button" data-switch>Create an account instead</button></div><p data-msg aria-live="polite"></p></form>`;
  const f = box.querySelector('[data-auth]');
  let mode = 'login';
  box.querySelector('[data-switch]').addEventListener('click', (e) => {
    mode = mode === 'login' ? 'register' : 'login';
    f.querySelector('[data-mode]').textContent = mode === 'login' ? 'Sign in' : 'Create account';
    e.target.textContent = mode === 'login' ? 'Create an account instead' : 'I already have an account';
    f.querySelector('[data-name]').hidden = mode === 'login';
    f.elements.password.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    box.querySelector('h1').textContent = mode === 'login' ? 'Sign in' : 'Create an account';
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = f.querySelector('[data-msg]');
    msg.textContent = '…'; msg.className = '';
    try {
      await api('/api/auth/' + mode, Object.fromEntries(new FormData(f)));
      location.href = new URLSearchParams(location.search).get('next') || '/library/';
    } catch (err) { msg.textContent = err.message; msg.className = 'err'; }
  });
}
render();
