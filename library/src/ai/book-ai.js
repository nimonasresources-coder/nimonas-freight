// Free Book AI: ask anything about a book. Answers stream from /app/api/book (same origin, the
// nimonas-library-app Worker), grounded in Wikipedia and the catalogue entry.
// Served at /ai/book-ai.js by functions/ai/[file].js; functions/_middleware.js adds it to pages.
// Adds: a card on every book page, the /ask/ page, a home-page link, and a link on empty searches.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The site's search lives next to its hashed app.js.
const JS_BASE = (document.querySelector('script[src*="/js/app.js"]')?.getAttribute('src') || '/assets/js/app.js').replace(/app\.js.*$/, '');

const isBnText = (s) => /[\u0980-\u09FF]/.test(s || '');
const lang = document.documentElement.lang === 'bn' || isBnText(document.querySelector('h1')?.textContent) ? 'bn' : 'en';
const T = {
  en: {
    title: 'Ask AI about this book', sub: 'Free · instant · in English or Bangla', ph: 'Ask anything about this book…',
    chips: ['What is this book about?', 'Is it worth reading? Who will enjoy it?', 'Main themes and characters', 'Books like this'],
    askTitle: 'Ask AI about any book', askSub: 'Describe a book, compare books, or get the perfect next read. Free.', askPh: 'e.g. What is Crime and Punishment about?',
    askChips: ['What is Crime and Punishment about?', 'Best books to start reading Rumi', 'A short classic novel for a beginner', 'What should I read after Sherlock Holmes?'],
    thinking: 'Thinking…', find: 'Read free in NIMONAS LIBRARY', copy: 'Copy', copied: 'Copied ✓', listen: '🔊 Listen', stop: '■ Stop', src: 'Facts from',
    note: 'AI answers can contain mistakes. Check important facts with the sources.', err: 'Could not answer right now. Please try again.', net: 'Please check your connection.',
    noVoice: 'No Bangla voice on this device',
  },
  bn: {
    title: 'এই বই নিয়ে AI-কে জিজ্ঞেস করুন', sub: 'বিনামূল্যে · সঙ্গে সঙ্গে · বাংলা বা ইংরেজিতে', ph: 'এই বই নিয়ে যেকোনো প্রশ্ন লিখুন…',
    chips: ['বইটি কী নিয়ে?', 'বইটি কি পড়ার মতো? কার ভালো লাগবে?', 'মূল বিষয় ও চরিত্র', 'এমন আরও বই'],
    askTitle: 'যেকোনো বই নিয়ে AI-কে জিজ্ঞেস করুন', askSub: 'বইয়ের পরিচয়, তুলনা, বা পরের বই বাছাই: বিনামূল্যে।', askPh: 'যেমন: পথের পাঁচালী কী নিয়ে লেখা?',
    askChips: ['পথের পাঁচালী কী নিয়ে লেখা?', 'রবীন্দ্রনাথের কোন উপন্যাস দিয়ে শুরু করব?', 'নতুন পাঠকের জন্য ছোট ক্লাসিক উপন্যাস', 'Sherlock Holmes এর পর কী পড়ব?'],
    thinking: 'ভাবছি…', find: 'NIMONAS LIBRARY-তে বিনামূল্যে পড়ুন', copy: 'কপি', copied: 'কপি হয়েছে ✓', listen: '🔊 শুনুন', stop: '■ থামুন', src: 'তথ্যসূত্র',
    note: 'AI-এর উত্তরে ভুল থাকতে পারে। গুরুত্বপূর্ণ তথ্য সূত্র দেখে মিলিয়ে নিন।', err: 'এখন উত্তর দেওয়া গেল না। আবার চেষ্টা করুন।', net: 'ইন্টারনেট সংযোগ দেখুন।',
    noVoice: 'এই ডিভাইসে বাংলা ভয়েস নেই',
  },
}[lang];
const L = (s) => (isBnText(s) ? ' lang="bn"' : '');

function inline(x) {
  return esc(x).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}
function md(text) {
  const out = []; let list = null, para = [];
  const fp = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
  const fl = () => { if (list) { out.push('</' + list + '>'); list = null; } };
  for (const ln of text.replace(/\r/g, '').split('\n')) {
    let m;
    if (!ln.trim()) { fp(); fl(); continue; }
    if ((m = ln.match(/^\s*#{1,4}\s+(.*)$/))) { fp(); fl(); out.push('<h3>' + inline(m[1]) + '</h3>'); continue; }
    if ((m = ln.match(/^\s*[-*•]\s+(.*)$/))) { fp(); if (list !== 'ul') { fl(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
    if ((m = ln.match(/^\s*\d+[.)]\s+(.*)$/))) { fp(); if (list !== 'ol') { fl(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
    if ((m = ln.match(/^\s*\*\*([^*]+)\*\*:?\s*$/))) { fp(); fl(); out.push('<h3>' + esc(m[1].replace(/:$/, '')) + '</h3>'); continue; }
    fl(); para.push(ln.trim());
  }
  fp(); fl();
  return out.join('');
}
function split(text) {
  const i = text.search(/\n?\s*\**FOLLOWUPS:?\**/i);
  if (i < 0) return { body: text, f: [] };
  const f = text.slice(i).replace(/^\s*\**FOLLOWUPS:?\**\s*/i, '').split(/\s*\|\s*|\n+/).map((x) => x.replace(/^[-*\d.)\s]+/, '').trim()).filter((x) => x.length > 3).slice(0, 3);
  return { body: text.slice(0, i).trim(), f };
}
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Books named in **bold** in the answer that this library actually holds.
async function libraryMatches(text, extra, selfHref) {
  const { search } = await import(JS_BASE + 'search-client.js');
  const titles = (text.match(/\*\*([^*]{2,90})\*\*/g) || []).map((x) => x.slice(2, -2).replace(/^["“'‘]|["”'’]$/g, '').trim());
  if (extra) titles.unshift(extra);
  const seen = new Set([selfHref]), out = [];
  for (const raw of titles) {
    const tt = raw.split(/\s+(?:by|—|–|-)\s+|[,(:]/)[0].replace(/["“”]/g, '').trim();
    if (tt.length < 3 || /^(in one line|what it is about|main themes|style|why it matters|who will enjoy|if you like|spoiler|এক কথায়|বইটি কী নিয়ে|মূল বিষয়|লেখার ধরন|কেন গুরুত্বপূর্ণ|কার ভালো লাগবে|এটি ভালো লাগলে)/i.test(tt)) continue;
    const nt = norm(tt);
    let res = [];
    try { res = await search(tt, 6); } catch { continue; }
    const hit = res.find((d) => !d.ext && /\/(book|ebook)\//.test(d.href) && (() => { const bt = norm(d.title.split(':')[0]); return bt === nt || bt.startsWith(nt + ' ') || (bt.startsWith(nt) && nt.length > 8) || (nt.startsWith(bt) && bt.length > 6); })());
    if (hit && !seen.has(hit.href)) { seen.add(hit.href); out.push(hit); }
    if (out.length >= 6) break;
  }
  return out;
}

async function ask(payload, onUpdate) {
  let text = '', meta = null, err = '';
  try {
    const r = await fetch('/app/api/book', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); throw new Error(j.message || T.err); }
    if (!r.ok || !r.body) throw new Error(T.err);
    const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '', last = 0;
    for (;;) {
      const x = await reader.read(); if (x.done) break;
      buf += dec.decode(x.value, { stream: true });
      const parts = buf.split('\n\n'); buf = parts.pop();
      for (const block of parts) {
        const ev = (block.match(/^event: (.*)$/m) || [])[1], data = (block.match(/^data: (.*)$/m) || [])[1];
        if (!ev || !data) continue;
        let j; try { j = JSON.parse(data); } catch { continue; }
        if (ev === 'meta') meta = j; else if (ev === 'delta') text += j.t; else if (ev === 'error') err = j.message;
      }
      if (text && Date.now() - last > 70) { last = Date.now(); onUpdate(text); }
    }
  } catch (e) { err = e.message || T.net; }
  return { text, meta, err };
}

function speak(text, btn) {
  const ss = window.speechSynthesis;
  if (ss.speaking) { ss.cancel(); document.querySelectorAll('[data-ai-listen]').forEach((b) => { b.textContent = T.listen; }); return; }
  const bn = isBnText(text), clean = text.replace(/[*#`|>]/g, ' ').replace(/\s+/g, ' ');
  const vs = ss.getVoices().filter((x) => (bn ? /^bn/i.test(x.lang) : /^en/i.test(x.lang)));
  if (bn && !vs.length) { btn.textContent = T.noVoice; setTimeout(() => { btn.textContent = T.listen; }, 2500); return; }
  const bits = clean.match(/[^.!?।]+[.!?।]*/g) || [clean];
  bits.forEach((s, i) => { const u = new SpeechSynthesisUtterance(s.trim()); if (vs[0]) u.voice = vs[0]; u.lang = bn ? 'bn-BD' : (vs[0] ? vs[0].lang : 'en-US'); if (i === bits.length - 1) u.onend = () => { btn.textContent = T.listen; }; ss.speak(u); });
  btn.textContent = T.stop;
}

function box(title, sub, ph, chips, cls) {
  const s = document.createElement('section');
  s.className = 'ai-card ' + (cls || '');
  s.innerHTML = `<div class="ai-head"><span class="ai-badge" aria-hidden="true">✨</span><div><h2${L(title)}>${esc(title)}</h2><p${L(sub)}>${esc(sub)}</p></div></div>
  <div class="ai-chips" data-aichips>${chips.map((c) => `<button class="chip" type="button"${L(c)}>${esc(c)}</button>`).join('')}</div>
  <div class="ai-log" data-ailog aria-live="polite"></div>
  <form class="ai-form" data-aiform autocomplete="off"><input name="q" type="text" maxlength="1200" placeholder="${esc(ph)}" aria-label="${esc(ph)}"${L(ph)}><button type="submit" class="btn-gold" aria-label="Ask">➤</button></form>
  <p class="ai-note"${L(T.note)}>${esc(T.note)}</p>`;
  return s;
}

function mount(root, book) {
  const log = root.querySelector('[data-ailog]'), form = root.querySelector('[data-aiform]'), input = form.elements.q, history = [];
  let busy = false;
  async function run(q) {
    q = (q || '').trim(); if (!q || busy) return;
    busy = true; input.value = ''; root.classList.add('ai-on');
    const u = document.createElement('div'); u.className = 'ai-q'; u.textContent = q; if (isBnText(q)) u.lang = 'bn'; log.append(u);
    const a = document.createElement('div'); a.className = 'ai-a'; a.innerHTML = `<div class="ai-think"><i></i><i></i><i></i> ${esc(T.thinking)}</div>`; log.append(a);
    a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const payload = { q, lang, history: history.slice(-6) };
    if (book) payload.book = book;
    const res = await ask(payload, (txt) => { a.innerHTML = `<div class="ai-body"${L(txt)}>${md(split(txt).body)}<span class="ai-cursor"></span></div>`; });
    const parts = split(res.text);
    let html = parts.body ? `<div class="ai-body"${L(parts.body)}>${md(parts.body)}</div>` : '';
    if (res.err) html += `<div class="ai-err"${L(res.err)}>${esc(res.err)}</div>`;
    const src = (res.meta && res.meta.sources) || [];
    if (src.length && parts.body) html += `<p class="ai-src">${esc(T.src)}: ${src.map((x) => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t.replace(/^Wikipedia \(\w+\): /, 'Wikipedia: '))}</a>`).join(' · ')}</p>`;
    html += '<div data-ai-found></div>';
    if (parts.f.length) html += `<div class="ai-chips ai-fups">${parts.f.map((f) => `<button class="chip" type="button"${L(f)}>${esc(f)}</button>`).join('')}</div>`;
    if (parts.body) html += `<div class="ai-acts"><button type="button" data-ai-copy>${esc(T.copy)}</button>${'speechSynthesis' in window ? `<button type="button" data-ai-listen>${esc(T.listen)}</button>` : ''}</div>`;
    a.innerHTML = html;
    a.querySelectorAll('.ai-fups .chip').forEach((b) => b.addEventListener('click', () => run(b.textContent)));
    const cp = a.querySelector('[data-ai-copy]');
    cp?.addEventListener('click', () => navigator.clipboard?.writeText(parts.body.replace(/\*\*/g, '') + '\n\n— NIMONAS LIBRARY · nimonaslibrary.com').then(() => { cp.textContent = T.copied; setTimeout(() => { cp.textContent = T.copy; }, 1500); }));
    const ls = a.querySelector('[data-ai-listen]');
    ls?.addEventListener('click', () => speak(parts.body, ls));
    if (parts.body) {
      history.push({ role: 'user', content: q }, { role: 'assistant', content: parts.body.slice(0, 1800) });
      const main = !book && res.meta?.book?.title ? res.meta.book.title : '';
      libraryMatches(parts.body, main, location.pathname).then((found) => {
        if (!found.length) return;
        a.querySelector('[data-ai-found]').innerHTML = `<div class="ai-found"><b${L(T.find)}>📚 ${esc(T.find)}</b><ul>${found.map((d) => `<li><a href="${esc(d.href)}"${L(d.title)}>${esc(d.title.split(':')[0])}</a> <small class="muted"${L(d.sub)}>${esc(d.sub)}</small></li>`).join('')}</ul></div>`;
      }).catch(() => {});
    }
    busy = false;
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); });
  root.querySelectorAll('[data-aichips] .chip').forEach((b) => b.addEventListener('click', () => run(b.textContent)));
  return run;
}

if (!window.__nimonasBookAI) {
window.__nimonasBookAI = true;
// Book page (static /book/… and on-demand /ebook/…): read the facts already shown on the page.
const art = document.querySelector('article.book-detail');
if (art) {
  const h1 = art.querySelector('h1');
  const dd = (label) => { const dt = [...art.querySelectorAll('dl.meta dt')].find((x) => x.textContent.trim().startsWith(label)); return dt?.nextElementSibling; };
  const subj = dd('Subjects') || dd('Genre');
  const book = {
    t: h1?.textContent.trim() || document.title.split('|')[0].trim(),
    a: [...art.querySelectorAll('.bd-authors a')].map((x) => x.textContent.trim()).slice(0, 3).join(', '),
    l: dd('Language')?.textContent.trim() || '',
    k: subj ? (subj.querySelectorAll('a').length ? [...subj.querySelectorAll('a')].map((x) => x.textContent.trim()) : [subj.textContent.trim()]) : [],
    c: dd('Categories')?.textContent.replace(/\s+/g, ' ').trim() || '',
    src: /wikisource/i.test(dd('Source')?.textContent || '') ? 'Bangla Wikisource' : 'Project Gutenberg',
  };
  const bnBook = isBnText(book.t + book.a);
  const t = bnBook ? { ...T, ...{ title: 'এই বই নিয়ে AI-কে জিজ্ঞেস করুন', sub: 'বিনামূল্যে · সঙ্গে সঙ্গে · বাংলা বা ইংরেজিতে', ph: 'এই বই নিয়ে যেকোনো প্রশ্ন লিখুন…', chips: ['বইটি কী নিয়ে?', 'বইটি কি পড়ার মতো? কার ভালো লাগবে?', 'মূল বিষয় ও চরিত্র', 'এমন আরও বই'] } } : T;
  const root = box(t.title, t.sub, t.ph, t.chips, 'ai-book');
  art.after(root);
  mount(root, book);
  // A small link near the actions jumps to the card.
  const acts = art.querySelector('.bd-actions');
  if (acts) {
    const j = document.createElement('button');
    j.type = 'button'; j.className = 'btn-ghost ai-jump'; j.innerHTML = `✨ ${esc(bnBook ? 'AI-কে জিজ্ঞেস করুন' : 'ASK AI ABOUT THIS BOOK')}<small>${esc(bnBook ? 'বিনামূল্যে' : 'free, instant')}</small>`;
    j.addEventListener('click', () => { root.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => root.querySelector('input').focus({ preventScroll: true }), 400); });
    acts.append(j);
  }
}

// The /ask/ page: any book, any question.
const page = document.querySelector('[data-book-ai-page]');
if (page) {
  const root = box(T.askTitle, T.askSub, T.askPh, T.askChips, 'ai-page');
  page.append(root);
  const run = mount(root, null);
  const q = new URLSearchParams(location.search).get('q');
  if (q) run(q.slice(0, 1200));
  else root.querySelector('input').focus({ preventScroll: true });
}

// Home page: a clear way in, under the search box.
const hl = document.querySelector('.hero .hero-listen');
if (hl && !document.querySelector('.hero-ai')) {
  const hlang = document.documentElement.lang;
  const p = document.createElement('p');
  p.className = 'hero-ai';
  p.innerHTML = `<a href="/ask/"><span aria-hidden="true">✨</span> <b>${hlang === 'bn' ? 'যেকোনো বই নিয়ে AI-কে জিজ্ঞেস করুন' : hlang === 'ar' ? 'اسأل الذكاء الاصطناعي عن أي كتاب' : 'Ask AI about any book'}</b> <small>${hlang === 'bn' ? 'বিনামূল্যে, বাংলা বা ইংরেজিতে' : hlang === 'ar' ? 'مجانًا' : 'free, in English or Bangla'}</small> <span aria-hidden="true">→</span></a>`;
  hl.before(p);
}

// Search with no results: offer the AI.
const sr = document.querySelector('[data-search-results]');
if (sr) {
  const addLink = () => {
    if (sr.querySelector('.ai-ask-link') || !/No resources in the library match/.test(sr.textContent)) return;
    const q = new URLSearchParams(location.search).get('q') || document.querySelector('input[name="q"]')?.value || '';
    if (!q.trim()) return;
    const p = document.createElement('p');
    p.innerHTML = `<a class="btn-gold ai-ask-link" href="/ask/?q=${encodeURIComponent(q.trim())}"${L(q)}>✨ ${esc(isBnText(q) ? `“${q.trim()}” নিয়ে AI-কে জিজ্ঞেস করুন` : `Ask AI about “${q.trim()}”`)}<small>${esc(isBnText(q) ? 'বিনামূল্যে' : 'free, instant')}</small></a>`;
    sr.append(p);
  };
  new MutationObserver(addLink).observe(sr, { childList: true });
  addLink();
}
}
