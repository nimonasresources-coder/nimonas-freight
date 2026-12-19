# Builds the Ask Atlas chat page, the floating "Ask Atlas" button and related copy. Safe to re-run.
import re, glob, os
os.chdir(os.path.join(os.path.dirname(__file__), '..', 'site'))
MIC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
STARTERS = ['A new supplier wants 100% advance payment. Is it safe?', 'The bank found discrepancies in my LC documents. What now?',
            'FOB vs CIF: which is better for me as an importer?', 'How do I calculate the landed cost of a container from China?',
            'আমি বাংলাদেশ থেকে পাট রপ্তানি শুরু করতে চাই। কীভাবে শুরু করব?', 'Amar container port e atke ache, demurrage barche. Ki korbo?',
            'I got a very cheap offer for 10,000 tonnes of sugar. Real or scam?', 'Taka is falling. How do I protect my import margin?']
main = f'''<main id="main"><div class="ph"><div class="wrap"><div class="crumbs"><a href="/">Home</a><span>›</span>Ask Atlas</div><h1>Ask Atlas</h1><p>Your AI trade advisor. Ask anything about importing, exporting, LCs, shipping, customs, prices or markets, in English, বাংলা or Banglish. Answers come from the Atlas library, with sources.</p></div></div>
<div class="chat">
<div id="cintro" class="chat-intro"><p style="margin:0;font:600 13px var(--sans);color:var(--muted)">Try one of these, or write your own situation below</p>
<div id="cstart" class="chat-starters"><button class="pill docpill" type="button" data-mode="doc">📄 Check an LC, contract, offer or email for red flags</button>{''.join(f'<button class="pill" type="button">{s}</button>' for s in STARTERS)}</div></div>
<div id="clog" class="chat-log" aria-live="polite"></div>
<div class="composer"><div class="modes" role="tablist" aria-label="What do you want to do?"><button type="button" role="tab" data-mode="ask" class="on" aria-selected="true">💬 Ask a question</button><button type="button" role="tab" data-mode="doc" aria-selected="false">📄 Check a document</button></div><p class="dochint" id="dochint" hidden>Paste the text of a draft LC, proforma invoice, contract, offer, or a supplier or buyer email. Atlas lists the red flags and what to change. Remove account numbers and personal details first. Nothing is stored.</p><form id="cform" autocomplete="off"><label class="sr" for="cq" style="position:absolute;left:-9999px">Your question</label><textarea id="cq" rows="1" maxlength="1500" placeholder="Describe your situation or ask a question…"></textarea><button class="mic" id="cmic" type="button" aria-label="Speak your question" hidden>{MIC}</button><button class="send" id="csend" type="submit" aria-label="Send">{SEND}</button></form>
<div class="row2"><div class="roles" id="croles">I am:<button class="pill" type="button" data-v="an importer">Importer</button><button class="pill" type="button" data-v="an exporter">Exporter</button><button class="pill" type="button" data-v="a trader">Trader</button><button class="pill" type="button" data-v="a student">Student</button></div><span class="r2r"><label class="vlang" id="cvlw" hidden>🎤 <select id="cvl" aria-label="Voice language"><option value="en-US">English</option><option value="bn-BD">বাংলা</option></select></label><button class="newchat" id="cnew" type="button">+ New chat</button></span></div>
<p class="chat-note">AI answers can be wrong. Check rates and rules with official sources before you act. Your questions are not stored by Atlas. <a href="/privacy/">Privacy</a></p></div>
</div></main>'''
s = open('ask/index.html', encoding='utf-8').read()
s = re.sub(r'<main id="main">.*?</main>', lambda m: main, s, flags=re.S)
if '/assets/ask.css' not in s: s = s.replace('<link rel="stylesheet" href="/assets/style.css">', '<link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/ask.css">')
s = s.replace('<title>Ask Atlas | NIMONAS Atlas</title>', '<title>Ask Atlas: AI trade advisor | NIMONAS Atlas</title>')
s = re.sub(r'(<meta name="description" content=")[^"]*', r'\1Ask any question about importing, exporting, letters of credit, shipping, customs or commodity markets, in English or Bangla. Free AI answers from the Atlas library, with sources.', s)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\1Ask any trade question in English or Bangla. Free AI answers from the Atlas library, with sources.', s)
if 'apple-touch-icon' not in s: s = s.replace('<link rel="manifest" href="/manifest.webmanifest">', '<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">', 1)
open('ask/index.html', 'w', encoding='utf-8').write(s)

# floating Ask button on every other page
FAB = '<a class="askfab" href="/ask/" data-askfab aria-label="Ask Atlas, the AI trade advisor"><span aria-hidden="true">◆</span> Ask Atlas</a>'
for f in glob.glob('**/*.html', recursive=True):
    if f.startswith('ask/'): continue
    t = open(f, encoding='utf-8').read(); o = t
    if 'data-askfab' not in t: t = t.replace('<script src="/assets/app.js" defer></script>', FAB + '<script src="/assets/app.js" defer></script>', 1)
    # privacy: describe Ask Atlas honestly
    t = t.replace('Calculators run entirely in your browser; the numbers you enter are not transmitted.', 'Calculators run entirely in your browser; the numbers you enter are not transmitted. When you use Ask Atlas, your question and the recent conversation are sent to our server and processed by an AI model on Cloudflare to write the answer. Atlas does not store your questions or build a profile of you; standard short-term server logs may record that a request was made.')
    # home hero: point to the AI
    t = t.replace('Describe a situation: a risky offer, a rejected LC, a stuck container. Atlas gives you a diagnosis and an action plan, backed by', 'Ask anything, in English or বাংলা: a risky offer, a rejected LC, a stuck container. Atlas AI gives you a clear answer and an action plan, backed by')
    # home: document-check chip
    if '<div class="chips"><a href="/ask/?q=A+supplier' in t:
        t = t.replace('<div class="chips"><a href="/ask/?q=A+supplier', '<div class="chips"><a href="/ask/?mode=doc" class="docchip">📄 Check an LC, contract or offer for red flags</a><a href="/ask/?q=A+supplier', 1)
    # app icons for phones
    if 'apple-touch-icon' not in t:
        t = t.replace('<link rel="manifest" href="/manifest.webmanifest">', '<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">', 1)
    if t != o: open(f, 'w', encoding='utf-8').write(t)
# app.js: pass the current page to Ask Atlas
a = open('assets/app.js', encoding='utf-8').read()
if 'data-askfab' not in a:
    a += "\n(function(){var f=document.querySelector('[data-askfab]');if(f)f.href='/ask/?from='+encodeURIComponent(location.pathname);})();\n"
    open('assets/app.js', 'w', encoding='utf-8').write(a)
CSS = ".askfab{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:40;display:inline-flex;align-items:center;gap:8px;background:var(--navy);color:#fff;border:1px solid var(--gold);border-radius:99px;padding:12px 18px;font:700 15px var(--sans);text-decoration:none;box-shadow:0 10px 30px rgba(10,20,36,.28)}.askfab span{color:var(--gold2)}.askfab:hover{background:var(--navy3);color:#fff}@media print{.askfab{display:none}}@media (max-width:640px){.askfab{right:14px;bottom:calc(14px + env(safe-area-inset-bottom));padding:11px 16px;font-size:14px}}"
c = open('assets/style.css', encoding='utf-8').read()
c = re.sub(r'\n*/\*askfab\*/.*?/\*/askfab\*/\n?', '\n', c, flags=re.S)
open('assets/style.css', 'w', encoding='utf-8').write(c.rstrip('\n') + '\n/*askfab*/' + CSS + '/*/askfab*/\n')
print('ask page ok')

# cache-busting: bump V whenever app.js / ask.js / style.css / ask.css change
V = '20261219f'
for f in glob.glob('**/*.html', recursive=True):
    t = open(f, encoding='utf-8').read()
    n = re.sub(r'(/assets/(?:app\.js|ask\.js|style\.css|ask\.css|tools\.js|wizards\.js))(\?v=[\w]+)?"', lambda m: m.group(1) + '?v=' + V + '"', t)
    if n != t: open(f, 'w', encoding='utf-8').write(n)
print('assets versioned', V)
