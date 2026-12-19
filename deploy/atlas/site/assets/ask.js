// Ask Atlas: AI chat that answers from Atlas pages (server: /api/ask, streamed).
(function () {
  var d = document, $ = function (id) { return d.getElementById(id); };
  var log = $('clog'), form = $('cform'), box = $('cq'), sendBtn = $('csend'), intro = $('cintro'), wrap = d.querySelector('.chat');
  function started(on) { if (intro) intro.hidden = on; if (wrap) wrap.classList.toggle('started', on); }
  if (!log || !form) return;
  var KEY = 'atlas-chat-v1', history = [], busy = false, role = '', mode = 'ask';
  var hint = $('dochint'), mic = $('cmic'), vsel = $('cvl');
  var params = new URLSearchParams(location.search);
  var fromPage = params.get('from') || '';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { u = u.trim(); return /^(https:\/\/|\/)/.test(u) && !/^\/\//.test(u) ? u : ''; }

  // Small, safe markdown: escape first, then add a few patterns.
  function inline(s, sources) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) { var v = safeUrl(u.replace(/&amp;/g, '&')); return v ? '<a href="' + esc(v) + '"' + (v[0] === '/' || v.indexOf('atlas.nimonas.net') > -1 ? '' : ' rel="noopener nofollow" target="_blank"') + '>' + t + '</a>' : t; });
    s = s.replace(/\[(\d{1,2})\]/g, function (m, n) { var src = sources && sources[+n - 1]; return src ? '<sup><a href="' + esc(src.u) + '" title="' + esc(src.t) + '">' + n + '</a></sup>' : (sources ? m : ''); });
    return s;
  }
  function md(text, sources) {
    var lines = text.replace(/\r/g, '').split('\n'), out = [], list = null, para = [], table = [];
    function flushP() { if (para.length) { out.push('<p>' + inline(para.join(' '), sources) + '</p>'); para = []; } }
    function flushL() { if (list) { out.push('</' + list + '>'); list = null; } }
    function flushT() {
      if (!table.length) return;
      var rows = table.filter(function (r) { return !/^\s*\|?\s*:?-{2,}/.test(r); });
      out.push('<table>' + rows.map(function (r, i) { var cells = r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|'); return '<tr>' + cells.map(function (c) { return (i ? '<td>' : '<th>') + inline(c.trim(), sources) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table>');
      table = [];
    }
    lines.forEach(function (ln) {
      var m;
      if (/^\s*\|.*\|\s*$/.test(ln)) { flushP(); flushL(); table.push(ln); return; } else flushT();
      if (!ln.trim()) { flushP(); flushL(); return; }
      if ((m = ln.match(/^\s*#{1,4}\s+(.*)$/))) { flushP(); flushL(); out.push('<h3>' + inline(m[1], sources) + '</h3>'); return; }
      if ((m = ln.match(/^\s*[-*•]\s+(.*)$/))) { flushP(); if (list !== 'ul') { flushL(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1], sources) + '</li>'); return; }
      if ((m = ln.match(/^\s*\d+[.)]\s+(.*)$/))) { flushP(); if (list !== 'ol') { flushL(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(m[1], sources) + '</li>'); return; }
      if (list && /^\s{2,}\S/.test(ln)) { out[out.length - 1] = out[out.length - 1].replace(/<\/li>$/, ' ' + inline(ln.trim(), sources) + '</li>'); return; }
      flushL(); para.push(ln.trim());
    });
    flushT(); flushP(); flushL();
    return out.join('');
  }
  function splitFollowups(text) {
    var i = text.search(/\n?\s*\**FOLLOWUPS:?\**/i);
    if (i < 0) return { body: text, f: [] };
    var f = text.slice(i).replace(/^\s*\**FOLLOWUPS:?\**\s*/i, '').split(/\s*\|\s*|\n+/).map(function (x) { return x.replace(/^[-*\d.)\s]+/, '').trim(); }).filter(function (x) { return x.length > 3; }).slice(0, 3);
    return { body: text.slice(0, i).trim(), f: f };
  }

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-12))); } catch (e) {} }
  function scrollEnd() { var r = log.lastElementChild; if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  function userBubble(text) { var el = d.createElement('div'); el.className = 'msg-u'; el.textContent = text; log.appendChild(el); }
  function docBubble(text) {
    var el = d.createElement('div'); el.className = 'msg-u doc';
    el.innerHTML = '<b>📄 Check this document</b><span>' + esc(text.slice(0, 220)) + (text.length > 220 ? '…' : '') + '</span><small>' + text.length.toLocaleString() + ' characters</small>';
    log.appendChild(el);
  }
  function answerCard() {
    var el = d.createElement('div'); el.className = 'msg-a';
    el.innerHTML = '<div class="who">◆ Atlas</div><div class="ans"><div class="thinking"><i></i><i></i><i></i> Reading the Atlas library…</div></div>';
    log.appendChild(el); return el;
  }
  function finish(el, text, meta, err) {
    var parts = splitFollowups(text), src = (meta && meta.sources) || [], pbs = (meta && meta.playbooks) || [];
    var html = parts.body ? md(parts.body, src) : '';
    if (err) html += '<div class="chat-err">' + esc(err) + '</div>';
    var cited = {}; (parts.body.match(/\[(\d{1,2})\]/g) || []).forEach(function (m) { cited[m.replace(/\D/g, '')] = 1; });
    var shown = src.filter(function (s) { return cited[s.n] || !parts.body; }).slice(0, 6);
    if (!shown.length) shown = src.slice(0, 3);
    if (shown.length) html += '<div class="srcs"><b>From the Atlas library</b><ol>' + shown.map(function (s) { return '<li value="' + s.n + '"><a href="' + esc(s.u) + '">' + esc(s.t) + '</a></li>'; }).join('') + '</ol></div>';
    var shownPages = {}; shown.forEach(function (s) { shownPages[s.u.split('#')[0]] = 1; });
    pbs = pbs.filter(function (p) { return !shownPages[p.u]; });
    if (pbs.length) html += '<div class="pbs">' + pbs.map(function (p) { return '<a href="' + esc(p.u) + '"><span>Step-by-step playbook</span>' + esc(p.t) + '</a>'; }).join('') + '</div>';
    if (parts.f.length) html += '<div class="fups">' + parts.f.map(function (q) { return '<button class="pill" type="button">' + esc(q) + '</button>'; }).join('') + '</div>';
    var isDoc = el.previousElementSibling && el.previousElementSibling.classList.contains('doc');
    if (parts.body) html += '<div class="acts"><button type="button" data-a="copy">Copy answer</button>' + ('speechSynthesis' in window ? '<button type="button" data-a="listen">🔊 Listen</button>' : '') + (isDoc ? '' : '<button type="button" data-a="share">Share question</button>') + '</div>';
    el.querySelector('.ans').outerHTML = '<div class="ans">' + html + '</div>';
    el.querySelectorAll('.fups .pill').forEach(function (b) { b.onclick = function () { askQ(b.textContent); }; });
    var c = el.querySelector('[data-a=copy]');
    if (c) c.onclick = function () { navigator.clipboard && navigator.clipboard.writeText(parts.body.replace(/\[(\d+)\]/g, '') + '\n\n— NIMONAS Atlas · atlas.nimonas.net/ask/').then(function () { c.textContent = 'Copied ✓'; setTimeout(function () { c.textContent = 'Copy answer'; }, 1500); }); };
    var ls = el.querySelector('[data-a=listen]');
    if (ls) ls.onclick = function () { speak(parts.body, ls); };
    var sh = el.querySelector('[data-a=share]');
    if (sh) sh.onclick = function () {
      var q = el.previousElementSibling ? el.previousElementSibling.textContent : '';
      var url = location.origin + '/ask/?q=' + encodeURIComponent(q);
      if (navigator.share) navigator.share({ title: 'Ask Atlas', text: q, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { sh.textContent = 'Link copied ✓'; setTimeout(function () { sh.textContent = 'Share question'; }, 1500); });
    };
    return parts.body;
  }

  // Read an answer aloud (uses the voices on the reader's device).
  function speak(text, btn) {
    var ss = window.speechSynthesis;
    if (ss.speaking) { ss.cancel(); d.querySelectorAll('[data-a=listen]').forEach(function (b) { b.textContent = '🔊 Listen'; }); return; }
    var bn = /[\u0980-\u09FF]/.test(text);
    var clean = text.replace(/\[(\d{1,2})\]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*#`|>]/g, ' ').replace(/[🔴🟠🟡]/gu, '').replace(/\s+/g, ' ');
    var vs = ss.getVoices(), v = vs.filter(function (x) { return bn ? /^bn/i.test(x.lang) : /^en/i.test(x.lang); });
    if (bn && !v.length) { btn.textContent = 'No Bangla voice on this device'; setTimeout(function () { btn.textContent = '🔊 Listen'; }, 2500); return; }
    var pick = v.filter(function (x) { return /en-(GB|IN|US)/i.test(x.lang) && /natural|google|samantha|daniel/i.test(x.name); })[0] || v[0];
    // Long answers are read in sentence-sized pieces (some browsers stop after ~15 seconds otherwise).
    var bits = clean.match(/[^.!?।]+[.!?।]*/g) || [clean];
    bits.forEach(function (t, i) {
      var u = new SpeechSynthesisUtterance(t.trim()); if (pick) u.voice = pick; u.lang = bn ? 'bn-BD' : (pick ? pick.lang : 'en-US'); u.rate = 1;
      if (i === bits.length - 1) u.onend = function () { btn.textContent = '🔊 Listen'; };
      ss.speak(u);
    });
    btn.textContent = '■ Stop';
  }

  // Ask / Check a document
  function setMode(m) {
    mode = m;
    d.querySelectorAll('.modes [data-mode]').forEach(function (b) { var on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (hint) hint.hidden = m !== 'doc';
    wrap.classList.toggle('docmode', m === 'doc');
    box.maxLength = m === 'doc' ? 9000 : 1500;
    box.placeholder = m === 'doc' ? 'Paste the document or message here…' : 'Describe your situation or ask a question…';
    sendBtn.setAttribute('aria-label', m === 'doc' ? 'Check document' : 'Send');
    grow();
  }
  d.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); box.focus(); }); });

  // Voice input (browsers with speech recognition: Chrome, Edge, Safari, Android)
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  if (SR && mic) {
    mic.hidden = false; if ($('cvlw')) $('cvlw').hidden = false;
    try { vsel.value = localStorage.getItem('atlas-voice') || (/^bn/i.test(navigator.language) ? 'bn-BD' : 'en-US'); } catch (e) {}
    vsel.onchange = function () { try { localStorage.setItem('atlas-voice', vsel.value); } catch (e) {} };
    mic.onclick = function () {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = vsel.value; rec.interimResults = true; rec.continuous = false;
      var base = box.value.trim();
      rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; box.value = (base ? base + ' ' : '') + t; grow(); };
      rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { box.placeholder = 'Microphone is blocked. Allow it in your browser settings, or type instead.'; } };
      rec.onend = function () { rec = null; mic.classList.remove('on'); mic.setAttribute('aria-label', 'Speak your question'); box.focus(); };
      mic.classList.add('on'); mic.setAttribute('aria-label', 'Stop listening');
      try { rec.start(); } catch (e) { rec = null; mic.classList.remove('on'); }
    };
  }

  function setBusy(b) { busy = b; sendBtn.disabled = b; box.disabled = false; }

  async function askQ(q) {
    q = (q || '').trim();
    if (!q || busy) return;
    started(true);
    var doc = mode === 'doc';
    if (doc && q.length < 40) { box.placeholder = 'Please paste the full text of the document (at least a few lines).'; box.value = q; return; }
    var sent = doc ? q : (role && !history.length ? 'I am ' + role + '. ' + q : q);
    if (doc) docBubble(q); else userBubble(q);
    box.value = ''; grow();
    var el = answerCard(); scrollEnd(); setBusy(true);
    var meta = null, text = '', err = '', ansEl = el.querySelector('.ans'), last = 0;
    try {
      var r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc ? { mode: 'review', q: q, note: role ? 'I am ' + role + '.' : '', history: history.slice(-4) } : { q: sent, history: history.slice(-6), page: fromPage }) });
      if (r.status === 429) { var j = await r.json().catch(function () { return {}; }); throw new Error(j.message || 'Too many questions. Please wait a few minutes.'); }
      if (!r.ok || !r.body) throw new Error('Atlas could not answer right now. Please try again.');
      var reader = r.body.getReader(), dec = new TextDecoder(), buf = '';
      for (;;) {
        var x = await reader.read(); if (x.done) break;
        buf += dec.decode(x.value, { stream: true });
        var parts = buf.split('\n\n'); buf = parts.pop();
        parts.forEach(function (block) {
          var ev = (block.match(/^event: (.*)$/m) || [])[1], data = (block.match(/^data: (.*)$/m) || [])[1];
          if (!ev || !data) return;
          var j; try { j = JSON.parse(data); } catch (e) { return; }
          if (ev === 'meta') meta = j;
          else if (ev === 'delta') text += j.t;
          else if (ev === 'error') err = j.message;
        });
        var now = Date.now();
        if (text && now - last > 60) { last = now; ansEl.innerHTML = md(splitFollowups(text).body, meta && meta.sources) + '<span class="cursor"></span>'; }
      }
    } catch (e) { err = e.message || 'Network problem. Please check your connection and try again.'; }
    var body = finish(el, text, meta, err);
    if (body) { history.push({ role: 'user', content: doc ? '[Document check] ' + q.slice(0, 1500) : sent }, { role: 'assistant', content: body.slice(0, 2000) }); save(); }
    if (doc) setMode('ask');
    setBusy(false); scrollEnd();
    try { var u = new URL(location.href); u.searchParams.delete('q'); history_replace(u); } catch (e) {}
  }
  function history_replace(u) { window.history.replaceState(null, '', u); }

  function grow() { box.style.height = 'auto'; box.style.height = Math.min(box.scrollHeight, mode === 'doc' ? 320 : 180) + 'px'; }
  box.addEventListener('input', grow);
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && (mode !== 'doc' || e.ctrlKey || e.metaKey)) { e.preventDefault(); askQ(box.value); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); askQ(box.value); });
  d.querySelectorAll('#cstart .pill:not([data-mode])').forEach(function (b) { b.onclick = function () { askQ(b.textContent); }; });
  d.querySelectorAll('#croles .pill').forEach(function (b) {
    b.onclick = function () { var on = b.classList.contains('on'); d.querySelectorAll('#croles .pill').forEach(function (x) { x.classList.remove('on'); }); if (!on) { b.classList.add('on'); role = b.dataset.v; } else role = ''; };
  });
  $('cnew').onclick = function () { history = []; save(); log.innerHTML = ''; started(false); box.focus(); };

  // Restore this tab's conversation.
  try {
    var old = JSON.parse(sessionStorage.getItem(KEY) || '[]');
    if (params.get('q')) old = []; // a new question from a link or tool starts a fresh chat
    if (old.length) {
      history = old; started(true);
      for (var i = 0; i < old.length; i += 2) {
        if (/^\[Document check\] /.test(old[i].content)) docBubble(old[i].content.slice(18)); else userBubble(old[i].content.replace(/^I am [a-z ]+\. /i, ''));
        if (old[i + 1]) { var el = answerCard(); finish(el, old[i + 1].content, null, ''); }
      }
    }
  } catch (e) {}

  if (params.get('mode') === 'doc') setMode('doc');
  var q0 = params.get('q');
  if (q0) askQ(q0); else if (matchMedia('(min-width: 700px)').matches) box.focus();
})();
