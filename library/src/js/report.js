const form = document.querySelector('[data-report]');
const msg = form.querySelector('[data-msg]');
const p = new URLSearchParams(location.search);
if (p.get('type') && form.elements.type.tagName === 'SELECT') form.elements.type.value = p.get('type');
if (p.get('url')) form.elements.url.value = p.get('url');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = 'Sending…';
  try {
    const r = await fetch('/api/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const j = await r.json();
    msg.textContent = r.ok ? (form.elements.type.value === 'advertise' ? 'Thank you. We have your enquiry and will reply by email.' : 'Thank you. Your report has been received and will be reviewed.') : j.error || 'Could not send.';
    msg.className = r.ok ? 'ok' : 'err';
    if (r.ok) form.reset();
  } catch { msg.textContent = 'Could not send. Please try again.'; msg.className = 'err'; }
});
