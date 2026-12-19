# Adds the Advertise page and the "Advertise here" spots to the Atlas site. Safe to re-run.
# Edit the settings below, then: python3 tools/ads.py && bash deploy.sh
import re, json, glob, os, urllib.parse
SITE = os.path.join(os.path.dirname(__file__), '..', 'site')
WA = '8801708520940'                 # WhatsApp for bookings
WA_SHOW = '+880 1708-520940'
EMAIL = 'info@nimonas.net'           # invoices, bank details, questions
BKASH = '01675771488'                # NIMONAS RESOURCES merchant bKash (Bangla QR in site/assets/bkash-qr.jpg)
PRICES = [('Home page banner', 'The first sponsored spot on the Atlas home page, seen by every visitor who starts there. One advertiser at a time.', 3000, 30),
          ('Guide and market box', 'A sponsored box at the end of 70+ guides, market sheets and playbooks: readers who are actively solving a trade problem.', 2000, 20),
          ('Sector sponsor', 'Your ad on every page of one sector you choose, e.g. shipping, payments and LCs, or a commodity family. One advertiser per sector.', 1500, 15),
          ('Featured link on Data and sources', 'Your service listed at the top of the sources directory, clearly marked as sponsored.', 800, 8)]

def wa(text): return f'https://wa.me/{WA}?text=' + urllib.parse.quote(text)
os.chdir(SITE)
tpl = open('contact/index.html', encoding='utf-8').read()

def page(path, title, desc, body, crumb):
    s = tpl
    s = s.replace('Contact and corrections | NIMONAS Atlas', f'{title} | NIMONAS Atlas')
    s = s.replace('How to send corrections, suggestions for sources, or general questions to the NIMONAS Atlas team.', desc)
    s = s.replace('https://atlas.nimonas.net/contact/', f'https://atlas.nimonas.net/{path}/')
    s = s.replace('"name": "Contact and corrections"', f'"name": "{title}"').replace('"headline": "Contact and corrections"', f'"headline": "{title}"')
    s = s.replace('<span>›</span>Contact and corrections</div><h1>Contact and corrections</h1>', f'<span>›</span>{crumb}</div><h1>{title}</h1>')
    s = re.sub(r'<div class="wrap layout"><article class="prose">.*?</article></div>', lambda m: f'<div class="wrap layout"><article class="prose">{body}</article></div>', s, flags=re.S)
    os.makedirs(path, exist_ok=True)
    open(f'{path}/index.html', 'w', encoding='utf-8').write(s)

book = wa('Assalamu alaikum. I would like to advertise on NIMONAS Atlas.\nCompany:\nWebsite:\nWhat we offer:\nAd spot (home banner / guide box / sector sponsor / featured link):\nMonths:')
rows = ''.join(f'<tr><td><b>{n}</b><br><span style="color:var(--muted);font-size:15px">{d}</span></td><td style="white-space:nowrap"><b>৳{p:,}</b> / month<br><span style="color:var(--muted);font-size:14px">US${u} abroad</span></td></tr>' for n, d, p, u in PRICES)
bkash = (f'<b>bKash merchant: {BKASH}</b> (NIMONAS RESOURCES). In the bKash app choose <b>“Payment”</b> (not “Send Money”), or scan the QR code below, and put your company name in the reference.<div class="qrbox"><img src="/assets/bkash-qr.jpg" width="228" height="350" alt="bKash Bangla QR for NIMONAS RESOURCES, merchant number {BKASH}" loading="lazy"></div>' if BKASH
         else '<b>bKash (merchant)</b> — the merchant number comes with your booking confirmation on WhatsApp.')
body = f'''
<p>NIMONAS Atlas is read by importers, exporters, traders, bankers and students who come to solve real trade problems. You can reach them with a clear, honest ad.</p>
<p><a class="btn" href="{book}" rel="noopener" target="_blank">Book on WhatsApp</a></p>
<h2 id="spots">Ad spots and prices</h2>
<table><thead><tr><th>Spot</th><th>Price</th></tr></thead><tbody>{rows}</tbody></table>
<p><b>Launch prices</b>, valid for bookings made until 31 March 2027. Longer bookings save more: 3 months 10% off, 6 months 15% off, 12 months 25% off. Need a custom package or several spots? Ask us.</p>
<h2 id="how">How it works</h2>
<ol><li>Send us a message on <a href="{book}" rel="noopener" target="_blank">WhatsApp ({WA_SHOW})</a> with your company, website, what you offer and the spot you want.</li>
<li>We check your ad against the rules below and confirm by WhatsApp, usually within one working day. <b>Please do not pay before we confirm.</b></li>
<li>Pay by bKash or bank transfer.</li>
<li>Your ad goes live within 24 hours of payment, marked “Sponsored”. We send you the link.</li></ol>
<h2 id="pay">Payment</h2>
<ul><li>{bkash}</li>
<li><b>Bank transfer</b> — email <a href="mailto:{EMAIL}?subject=Atlas%20ad%20-%20bank%20details">{EMAIL}</a> for our bank details and an invoice.</li></ul>
<div class="callout warn"><b>Protect yourself</b><p>We only take payment after confirming your booking from {WA_SHOW} or {EMAIL}. Payments go only to our merchant bKash {BKASH} (NIMONAS RESOURCES) or a NIMONAS company bank account, never to a personal number. If anyone asks you to pay elsewhere in our name, do not pay and tell us.</p></div>
<h2 id="rules">What we accept</h2>
<p>Ads must be halal, honest and useful to people in trade. Welcome: logistics and freight, customs and C&amp;F agents, inspection and testing, packaging, warehousing, insurance (takaful welcome), Islamic banking and finance, trade software, training and courses, manufacturers and exporters with verifiable registration.</p>
<p>We do not accept:</p>
<ul><li>Alcohol, pork, gambling, betting, lotteries, adult content, tobacco or drugs.</li>
<li>Interest-based (riba) loans or credit products.</li>
<li>Crypto, forex or other speculative “get rich” schemes.</li>
<li>Commodity offers, “SBLC / bank guarantee leasing”, “proof of funds” or any deal that asks readers to pay fees upfront.</li>
<li>Anything against Islam, misleading claims, or ads pretending to be Atlas content.</li></ul>
<p>Ads are always labelled “Sponsored”. They never change our guides, rankings or advice, and an ad is not an endorsement: readers should still <a href="/guides/counterparty-due-diligence/">check any company</a> before doing business.</p>
<p class="review">Questions? WhatsApp <a href="{book}" rel="noopener" target="_blank">{WA_SHOW}</a> or email <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>'''
page('advertise', 'Advertise on NIMONAS Atlas', 'Reach importers, exporters and traders. Ad spots, prices, rules and how to pay by bKash or bank transfer.', body, 'Advertise')

# --- the "Advertise here" spots (replaced by real ads later) ---
SLOT = '<div class="adslot"><span class="tag">Sponsored</span><p><b>Your business here.</b> Reach importers, exporters and traders on Atlas.</p><a href="/advertise/">Advertise on Atlas →</a></div>'
CSS = '\n.adslot{border:1px dashed var(--gold);border-radius:var(--radius);padding:18px 20px;margin:28px 0;background:linear-gradient(180deg,rgba(200,162,74,.06),transparent)}.adslot p{margin:6px 0 8px;color:var(--muted);font:15px/1.5 var(--sans)}.adslot p b{color:var(--ink)}.adslot a{font:600 14px var(--sans);color:var(--accent)}\n.prose table td{vertical-align:top}\n.qrbox{margin:14px 0 6px}.qrbox img{display:block;border-radius:14px;box-shadow:var(--shadow);max-width:100%;height:auto;background:#fff}\n'
css = open('assets/style.css', encoding='utf-8').read()
css = re.sub(r'\n*/\*ads\*/.*?/\*/ads\*/\n?', '\n', css, flags=re.S)
css = re.sub(r'\n*\.adslot\{.*?\.qrbox img\{[^}]*\}\n?', '\n', css, flags=re.S)  # older unmarked copy
open('assets/style.css', 'w', encoding='utf-8').write(css.rstrip('\n') + '\n/*ads*/' + CSS.rstrip('\n') + '\n/*/ads*/\n')
for f in glob.glob('**/index.html', recursive=True):
    s = open(f, encoding='utf-8').read(); o = s
    if f.startswith(('guides/', 'markets/', 'playbooks/', 'economics/', 'countries/')) and f.count('/') == 2 and 'class="adslot"' not in s:
        s = s.replace('<p class="review">', SLOT + '<p class="review">', 1)
    if f == 'index.html' and 'class="adslot"' not in s:
        s = s.replace('<section class="sec alt">', f'<section class="sec" style="padding:28px 0 0"><div class="wrap">{SLOT}</div></section><section class="sec alt">', 1)
    if '<li><a href="/advertise/">' not in s:
        s = s.replace('<li><a href="/contact/">Contact</a></li>', '<li><a href="/contact/">Contact</a></li><li><a href="/advertise/">Advertise</a></li>')
    # honest notices now that ads exist
    s = s.replace('This is a static information website. It has no accounts, forms or advertising.', 'This is a static information website. It has no accounts or forms. It shows a few sponsored ads, clearly labelled, served from this site itself: no ad networks and no ad tracking.')
    s = s.replace('If we add analytics or forms in future, this notice will be updated first.', 'If we add analytics, ad networks or forms in future, this notice will be updated first.')
    s = s.replace('Independence.</strong> No paid placements or sponsored rankings.', 'Independence.</strong> Ads are labelled “Sponsored”, follow our <a href="/advertise/#rules">ad rules</a>, and never change rankings, guides or advice.')
    if f == 'contact/index.html' and 'advertise' not in s:
        s = s.replace('<li>For shipping and freight enquiries', '<li>To advertise on Atlas, see <a href="/advertise/">Advertise</a> or WhatsApp ' + WA_SHOW + '.</li><li>For shipping and freight enquiries')
    if s != o: open(f, 'w', encoding='utf-8').write(s)

sm = open('sitemap.xml', encoding='utf-8').read()
if '/advertise/' not in sm:
    open('sitemap.xml', 'w', encoding='utf-8').write(sm.replace('</urlset>', '<url><loc>https://atlas.nimonas.net/advertise/</loc><lastmod>2026-12-19</lastmod></url></urlset>'))
idx = json.load(open('search-index.json', encoding='utf-8'))
idx = [i for i in idx if i['u'] != '/advertise/'] + [{'t': 'Advertise on NIMONAS Atlas', 'u': '/advertise/', 's': 'About', 'd': 'Ad spots, prices, rules and how to pay by bKash or bank transfer.', 'h': 'Ad spots and prices How it works Payment What we accept', 'x': 'advertise advertising sponsor sponsored ad bKash bank payment price', 'f': 0}]
json.dump(idx, open('search-index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('done')
