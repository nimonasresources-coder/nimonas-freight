// NIMONAS administration panel (role-based; every change is audit-logged server-side).
import { esc } from './app.js';
const root = document.querySelector('[data-admin]');
const api = async (path, opts = {}) => {
  const r = await fetch('/api/admin' + path, { ...opts, headers: { 'content-type': 'application/json' }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
};
const STATUSES = ['draft', 'review', 'rights', 'approved', 'published', 'unavailable', 'removed'];
const STATUS_LABEL = { draft: 'Draft', review: 'Under Review', rights: 'Rights Verification', approved: 'Approved', published: 'Published', unavailable: 'Unavailable', removed: 'Removed' };
const RIGHTS = { public_domain: 'Public domain', open_access: 'Open access', cc: 'Creative Commons licence', publisher_permission: 'Publisher permission', external_only: 'External access only (link, no download)', unknown: 'Rights unknown' };
const TYPES = ['book', 'audiobook', 'video', 'article', 'research_paper', 'journal', 'presentation', 'document', 'encyclopedia', 'dictionary'];
const FORMAT_KINDS = { read: 'Read online', download: 'Download file', audio: 'Audiobook', video: 'Video', external: 'Original source link' };

let me;
try {
  me = (await (await fetch('/api/auth/me')).json()).user;
} catch {}
if (!me || !['admin', 'editor', 'reviewer'].includes(me.role)) {
  root.innerHTML = `<h1>Administration</h1><p>${me ? 'Your account does not have staff access.' : 'Please <a href="/account/?next=/admin/">sign in</a> with a staff account.'}</p>`;
} else {
  const tabs = [['dash', 'Dashboard'], ['resources', 'Resources'], ['new', 'Add resource'], ['reports', 'Reports'], ['audit', 'Audit log']];
  if (me.role === 'admin') tabs.push(['users', 'Staff & roles']);
  root.innerHTML = `<h1>Administration</h1><p class="muted">Signed in as ${esc(me.email)} (${esc(me.role)})</p><nav class="admin-nav">${tabs.map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join('')}</nav><div data-pane></div>`;
  const pane = root.querySelector('[data-pane]');
  const nav = root.querySelector('.admin-nav');
  const show = async (tab, arg) => {
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab));
    pane.innerHTML = '<p class="muted">Loading…</p>';
    try { await VIEWS[tab](arg); } catch (e) { pane.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  };
  nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.tab); });

  const VIEWS = {
    async dash() {
      const s = await api('/stats');
      pane.innerHTML = `<div class="kpis">
${[['Static catalogue records', s.static_records], ['Managed resources', s.resources_total], ['Published', s.by_status.published || 0], ['Awaiting review', (s.by_status.review || 0) + (s.by_status.rights || 0)], ['Open reports', s.open_reports], ['Registered readers', s.users], ['Downloads (30 days)', s.events.download || 0], ['Online reads (30 days)', (s.events.read || 0) + (s.events.reader || 0)], ['Searches (30 days)', s.events.search || 0]].map(([l, v]) => `<div><b>${v}</b>${l}</div>`).join('')}
</div>
<h2>Searches with no results (30 days)</h2>${s.failed_searches.length ? `<table class="table"><tr><th>Query</th><th>Times</th></tr>${s.failed_searches.map((f) => `<tr><td>${esc(f.query)}</td><td>${f.n}</td></tr>`).join('')}</table>` : '<p class="muted">None recorded.</p>'}
<h2>Most opened resources (30 days)</h2>${s.top_resources.length ? `<table class="table"><tr><th>Resource</th><th>Events</th></tr>${s.top_resources.map((f) => `<tr><td>${esc(f.resource)}</td><td>${f.n}</td></tr>`).join('')}</table>` : '<p class="muted">None recorded.</p>'}
<p class="muted small">Counts are anonymous event tallies (no IP addresses or user IDs are stored with them).</p>`;
    },
    async resources() {
      const q = new URLSearchParams({ status: VIEWS._status || '', q: VIEWS._q || '' });
      const { items } = await api('/resources?' + q);
      pane.innerHTML = `<form class="filters" style="flex-direction:row;position:static" data-f><label>Status <select name="status"><option value="">All</option>${STATUSES.map((s) => `<option value="${s}"${VIEWS._status === s ? ' selected' : ''}>${STATUS_LABEL[s]}</option>`).join('')}</select></label><label>Search <input name="q" value="${esc(VIEWS._q || '')}"></label></form>
<table class="table"><thead><tr><th>Title</th><th>Type</th><th>Rights</th><th>Status</th><th>Updated</th></tr></thead><tbody>${items.map((r) => `<tr><td><a href="#" data-edit="${r.id}">${esc(r.title)}</a><br><small class="muted">${esc(r.authors || '')}</small></td><td>${esc(r.type)}</td><td>${esc(RIGHTS[r.rights_status] || r.rights_status || '—')}</td><td><span class="badge ${r.status}">${STATUS_LABEL[r.status]}</span></td><td class="small">${new Date(r.updated_at).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No resources yet. Use “Add resource”.</td></tr>'}</tbody></table>`;
      pane.querySelector('[data-f]').addEventListener('change', (e) => { VIEWS._status = e.currentTarget.elements.status.value; VIEWS._q = e.currentTarget.elements.q.value; show('resources'); });
      pane.querySelectorAll('[data-edit]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show('new', a.dataset.edit); }));
    },
    async new(id) {
      const r = id ? (await api('/resources/' + id)).item : { status: 'draft', type: 'book', formats: [], rights: { status: 'unknown' } };
      const f = (n, label, type = 'text', extra = '') => `<label>${label}<input name="${n}" type="${type}" value="${esc(r[n] ?? '')}" ${extra}></label>`;
      const rights = r.rights || {};
      pane.innerHTML = `<h2>${id ? 'Edit resource' : 'Add a resource'}</h2>
<form class="form" data-res>
${f('title', 'Full title *', 'text', 'required maxlength="500"')}${f('original_title', 'Original title')}
<label>Type<select name="type">${TYPES.map((t) => `<option${r.type === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
${f('authors', 'Author(s), separated by ;')}${f('translators', 'Translator(s)')}${f('editors', 'Editor(s)')}${f('narrator', 'Narrator / speaker')}
${f('publisher', 'Publisher')}${f('year', 'Publication year', 'text', 'maxlength="12"')}${f('original_date', 'Original publication date')}${f('edition', 'Edition')}${f('isbn', 'ISBN', 'text', 'pattern="[0-9Xx\\- ]{10,17}"')}
${f('language', 'Language (ISO code, e.g. bn, ar, en)', 'text', 'maxlength="12"')}${f('original_language', 'Original language')}
${f('category', 'Main category (slug)')}${f('subcategory', 'Subcategory')}${f('subjects', 'Subjects, separated by ;')}${f('tags', 'Tags, separated by ;')}
${f('cover_url', 'Cover image URL (https)', 'url')}${f('page_count', 'Page count', 'number', 'min="1"')}${f('duration', 'Duration (audio/video)')}
<label>Difficulty<select name="difficulty"><option value="">—</option>${['beginner', 'intermediate', 'advanced'].map((d) => `<option${r.difficulty === d ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
<label style="grid-column:1/-1">Description<textarea name="description" rows="4" maxlength="5000">${esc(r.description || '')}</textarea></label>
<label class="check"><input type="checkbox" name="description_ai" ${r.description_ai ? 'checked' : ''}> Description is AI-generated (shown with a label)</label>
<label style="grid-column:1/-1">Author biography<textarea name="author_bio" rows="3" maxlength="3000">${esc(r.author_bio || '')}</textarea></label>
<fieldset><legend>Rights record (required before publishing)</legend>
<label>Rights status<select name="rights.status">${Object.entries(RIGHTS).map(([k, l]) => `<option value="${k}"${rights.status === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
<label>Creative Commons licence<input name="rights.cc_license" value="${esc(rights.cc_license || '')}" placeholder="e.g. CC BY 4.0"></label>
<label>Source URL<input name="rights.source_url" type="url" value="${esc(rights.source_url || '')}"></label>
<label>Licence URL<input name="rights.license_url" type="url" value="${esc(rights.license_url || '')}"></label>
<label>Source institution<input name="rights.institution" value="${esc(rights.institution || '')}"></label>
<label>Attribution requirements<input name="rights.attribution" value="${esc(rights.attribution || '')}"></label>
<label>Commercial reuse restrictions<input name="rights.commercial" value="${esc(rights.commercial || '')}"></label>
<p class="muted small" style="grid-column:1/-1">Last verified: ${rights.verified_at ? new Date(rights.verified_at).toLocaleString() + ' by ' + esc(rights.reviewer || '') : 'never'}. Downloads are only allowed for public domain, open access, Creative Commons or publisher permission. Unknown rights cannot be published.</p>
${['admin', 'reviewer'].includes(me.role) ? '<label class="check"><input type="checkbox" name="rights.verify"> I have verified these rights today</label>' : ''}
</fieldset>
<fieldset data-formats><legend>Formats and links (one profile, many formats)</legend>
${(r.formats.length ? r.formats : [{}]).map(fmtRow).join('')}
<button type="button" class="btn-ghost" data-addfmt>+ Add format</button>
</fieldset>
<label>Workflow status<select name="status">${STATUSES.map((s) => `<option value="${s}"${r.status === s ? ' selected' : ''}>${STATUS_LABEL[s]}</option>`).join('')}</select></label>
<div style="grid-column:1/-1"><button class="btn-gold">Save</button> <span data-msg aria-live="polite"></span></div>
</form>`;
      const form = pane.querySelector('[data-res]');
      form.querySelector('[data-addfmt]').addEventListener('click', (e) => e.target.insertAdjacentHTML('beforebegin', fmtRow({})));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const body = { rights: {}, formats: [] };
        for (const [k, v] of fd) {
          if (k.startsWith('rights.')) body.rights[k.slice(7)] = v;
          else if (!k.startsWith('fmt.')) body[k] = v;
        }
        body.description_ai = fd.has('description_ai');
        body.rights.verify = fd.has('rights.verify');
        form.querySelectorAll('.fmt-row').forEach((row) => {
          const g = (n) => row.querySelector(`[name="fmt.${n}"]`).value.trim();
          if (g('url')) body.formats.push({ kind: g('kind'), format: g('format'), url: g('url'), file_size: g('size') });
        });
        const msg = form.querySelector('[data-msg]');
        try {
          const res = await api('/resources' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
          if (!id) { await show('new', res.id); const m = pane.querySelector('[data-msg]'); m.textContent = 'Saved. You are now editing the new record.'; m.className = 'ok'; }
          else { msg.textContent = 'Saved.'; msg.className = 'ok'; }
        } catch (err) { msg.textContent = err.message; msg.className = 'err'; }
      });
    },
    async reports() {
      const { items } = await api('/reports');
      pane.innerHTML = `<table class="table"><thead><tr><th>Received</th><th>Type</th><th>URL</th><th>Details</th><th>Status</th></tr></thead><tbody>${items.map((r) => `<tr><td class="small">${new Date(r.created_at).toLocaleString()}</td><td>${esc(r.type)}</td><td class="small">${esc(r.url || '')}</td><td>${esc(r.details)}${r.email ? `<br><small class="muted">${esc(r.email)}</small>` : ''}</td><td><select data-rep="${r.id}">${['open', 'in_progress', 'resolved', 'rejected'].map((s) => `<option${r.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No reports.</td></tr>'}</tbody></table>`;
      pane.querySelectorAll('[data-rep]').forEach((s) => s.addEventListener('change', () => api('/reports/' + s.dataset.rep, { method: 'PUT', body: { status: s.value } })));
    },
    async audit() {
      const { items } = await api('/audit');
      pane.innerHTML = `<table class="table"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead><tbody>${items.map((a) => `<tr><td class="small">${new Date(a.at).toLocaleString()}</td><td>${esc(a.email || a.user_id)}</td><td>${esc(a.action)}</td><td class="small">${esc(a.target)}</td><td class="small">${esc(a.detail || '')}</td></tr>`).join('')}</tbody></table>`;
    },
    async users() {
      const { items } = await api('/users');
      pane.innerHTML = `<p class="muted">Staff roles: <b>admin</b> (everything), <b>reviewer</b> (rights verification, approval, publishing), <b>editor</b> (add and edit resources, submit for review), <b>reader</b> (no staff access).</p><table class="table"><thead><tr><th>Email</th><th>Joined</th><th>Role</th></tr></thead><tbody>${items.map((u) => `<tr><td>${esc(u.email)}</td><td class="small">${new Date(u.created_at).toLocaleDateString()}</td><td><select data-role="${u.id}"${u.id === me.id ? ' disabled' : ''}>${['reader', 'editor', 'reviewer', 'admin'].map((r) => `<option${u.role === r ? ' selected' : ''}>${r}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
      pane.querySelectorAll('[data-role]').forEach((s) => s.addEventListener('change', async () => { try { await api('/users/' + s.dataset.role, { method: 'PUT', body: { role: s.value } }); } catch (e) { alert(e.message); } }));
    },
  };
  function fmtRow(x) {
    return `<div class="fmt-row" style="display:contents"><label>Kind<select name="fmt.kind">${Object.entries(FORMAT_KINDS).map(([k, l]) => `<option value="${k}"${x.kind === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Format (PDF, EPUB, MP3, YouTube…)<input name="fmt.format" value="${esc(x.format || '')}"></label><label>URL (https)<input name="fmt.url" type="url" value="${esc(x.url || '')}"></label><label>File size<input name="fmt.size" value="${esc(x.file_size || '')}"></label></div>`;
  }
  show('dash');
}
