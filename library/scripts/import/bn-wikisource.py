#!/usr/bin/env python3
"""Build data/bn_wikisource.json from the official Bangla Wikisource dump.

Usage:
  curl -s https://dumps.wikimedia.org/bnwikisource/latest/bnwikisource-latest-pages-articles.xml.bz2 \
    | bzcat | python3 scripts/import/bn-wikisource.py DUMP_DATE

Records are book *editions* listed on Wikisource author pages (namespace লেখক), each tied to a
scanned edition (নির্ঘণ্ট index page). Only facts present in the dump are kept: title as written on
the author page, people and their role (from the section heading), the year Wikisource gives, the
genre heading, the proofreading status of the scan, and the licence template on the transcribed
text when there is one. Nothing is invented. Index pages that no author page lists are skipped
(no attribution available), as are disambiguation pages.
"""
import sys, re, json, os, hashlib, urllib.parse, xml.etree.ElementTree as ET

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DUMP_DATE = sys.argv[1] if len(sys.argv) > 1 else 'unknown'
NS = '{http://www.mediawiki.org/xml/export-0.11/}'
index_pages, author_pages, transcluded = {}, {}, {}

for _, el in ET.iterparse(sys.stdin.buffer, events=('end',)):
    if el.tag.split('}')[1] != 'page':
        continue
    title = el.findtext(NS + 'title') or ''
    ns = el.findtext(NS + 'ns')
    if el.find(NS + 'redirect') is None:
        rev = el.find(NS + 'revision')
        text = (rev.findtext(NS + 'text') if rev is not None else '') or ''
        if ns == '102':
            index_pages[title] = text[:4000]
        elif ns == '100':
            author_pages[title] = text
        elif ns in ('0', '114') and '/' not in title:
            m = re.search(r'<pages\s+index\s*=\s*(?:"([^"]+)"|\'([^\']+)\'|([^\s/>]+))', text)
            if m:
                lic = re.findall(r'\{\{\s*((?:PD|Pd|CC|cc)[-/][^|}]*)', text)
                name = title  # dump titles already carry their namespace prefix
                transcluded.setdefault('নির্ঘণ্ট:' + (m.group(1) or m.group(2) or m.group(3)).strip(), (name, lic[0].strip() if lic else None))
    el.clear()

# ---- Bengali -> Latin transliteration (for readable URL slugs only) ----
CONS = dict(zip('কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ', 'k kh g gh ng ch chh j jh n t th d dh n t th d dh n p ph b bh m j r l sh sh s h'.split()))
CONS.update({'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y'})
VOW = dict(zip('অআইঈউঊঋএঐওঔ', 'a a i i u u ri e oi o ou'.split()))
SIGN = dict(zip('ািীুূৃেৈোৌ', 'a i i u u ri e oi o ou'.split()))
OTHER = {'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': '', '্': '', '\u200c': '', '\u200d': ''}
DIG = dict(zip('০১২৩৪৫৬৭৮৯', '0123456789'))

def translit(s):
    s = s.replace('ড়', 'ড়').replace('ঢ়', 'ঢ়').replace('য়', 'য়')
    out = []
    for i, c in enumerate(s):
        nxt = s[i + 1] if i + 1 < len(s) else ''
        if c in CONS:
            prev = s[i - 1] if i else ''
            out.append('y' if c == 'য' and prev == '্' else CONS[c])
            if prev == '্' and nxt not in SIGN and nxt != '্' and nxt not in CONS:
                out.append('a')  # word-final conjunct is voiced: chandra, indra
            # inherent vowel, except before a vowel sign, a hasanta or the end of a word
            if nxt not in SIGN and nxt != '্' and (nxt in CONS or nxt in OTHER and nxt != '্'):
                out.append('a')
        elif c in VOW: out.append(VOW[c])
        elif c in SIGN: out.append(SIGN[c])
        elif c in OTHER: out.append(OTHER[c])
        elif c in DIG: out.append(DIG[c])
        else: out.append(c)
    return ''.join(out)

def slugify(s, n=60):
    t = translit(s).lower()
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:n].strip('-') or 'boi'

ROLE = [(re.compile('অনুবাদ'), 'translator'), (re.compile('সম্পাদ'), 'editor'), (re.compile('চিত্র'), 'illustrator')]
GENRE = [
    (r'ঐতিহাসিক (নাটক|উপন্যাস|কল্প)|পৌরাণিক নাটক', ['literature-fiction']),
    (r'শিশু|কিশোর|রূপকথা|উপকথা|ছড়া', ['children-young-readers', 'literature-fiction']),
    (r'উপন্যাস|গল্প|কবিতা|কাব্য|নাটক|প্রহসন|গান|গীত|সাহিত্য|রম্য', ['literature-fiction']),
    (r'জীবনী|আত্মজীবনী|আত্মচরিত|স্মৃতি|পত্র|চিঠি|দিনলিপি', ['biography']),
    (r'ইতিহাস|ঐতিহাসিক', ['history-civilisation']),
    (r'ভ্রমণ', ['geography-travel']),
    (r'বিশ্বকোষ|অভিধান|কোষ', ['encyclopedias-reference']),
    (r'পাঠ্য|শিক্ষা', ['education-learning']),
    (r'ধর্ম|ইসলাম|কুরআন|কোরআন|হাদিস|সাধু|বৈষ্ণব|পুরাণ|উপনিষদ|বেদ|গীতা|বাইবেল', ['religion-spirituality']),
    (r'বিজ্ঞান', ['science-technology']), (r'গণিত', ['mathematics-statistics']),
    (r'চিকিৎসা|স্বাস্থ্য|আয়ুর্বেদ', ['medicine-health']), (r'আইন|সংবিধান|রাজনীতি|রাজনৈতিক', ['law-politics']),
    (r'অর্থনীতি|বাণিজ্য', ['business-economics']), (r'সঙ্গীত|সংগীত|শিল্প|চিত্রকলা', ['arts-culture']),
    (r'ব্যাকরণ|ভাষা', ['languages-linguistics']), (r'দর্শন', ['philosophy-psychology']),
    (r'প্রবন্ধ|নিবন্ধ|বক্তৃতা|অভিভাষণ', ['literature-fiction']),
]
STATUS = {'V': 'validated', 'T': 'proofread', 'C': 'proofread', 'OCR': 'scan', 'X': 'scan', 'L': 'problem'}

editions = {}
for page, text in author_pages.items():
    person = page.split(':', 1)[1].strip()
    heading = None
    for line in text.split('\n'):
        h = re.match(r'^=+\s*(.*?)\s*=+\s*$', line)
        if h:
            heading = re.sub(r"[\[\]']", '', h.group(1)); continue
        if 'সংস্করণ সারি' not in line or 'p1957' not in line:
            continue
        url = re.search(r'p1957\s*=\s*(\S+?)\s*(?:\||\}\})', line)
        if not url or 'bn.wikisource.org/wiki/' not in url.group(1):
            continue
        index = urllib.parse.unquote(url.group(1).split('/wiki/', 1)[1]).replace('_', ' ')
        if index not in index_pages:
            continue
        lab = re.search(r"label\s*=\s*(?:'')?\[\[d:Q\d+\|([^\]]+)\]\]", line) or re.search(r'label\s*=\s*([^|}]+)', line)
        label = re.sub(r"''|\[\[|\]\]|^d:", '', lab.group(1)).strip() if lab else ''
        label = re.sub(r'^অনুবাদ:', '', label)
        if re.fullmatch(r'Q\d+', label):
            label = ''
        item = re.search(r'item\s*=\s*(Q\d+)', line)
        year = re.search(r'p577\s*=\s*(\d{4})', line)
        role = next((r for rx, r in ROLE if heading and rx.search(heading)), 'author')
        if person == 'উইকিসংকলন সম্প্রদায়':
            role = 'translator'  # translations made by the Wikisource community
        e = editions.setdefault(index, {'index': index, 'labels': [], 'item': None, 'year': None, 'agents': [], 'headings': []})
        if label: e['labels'].append(label)
        e['item'] = e['item'] or (item.group(1) if item else None)
        e['year'] = e['year'] or (year.group(1) if year else None)
        if heading: e['headings'].append(heading)
        if not any(a['name'] == person for a in e['agents']):
            e['agents'].append({'name': person, 'role': role, 'slug': 'bn-' + slugify(person, 50)})

records, used = [], set()
for index, e in sorted(editions.items()):
    idx = index_pages[index]
    prog = re.search(r'\|\s*Progress\s*=\s*([A-Z]+)', idx)
    status = STATUS.get(prog.group(1) if prog else '', 'scan')
    if status == 'problem':
        continue
    fallback = re.sub(r'\.(djvu|pdf)$', '', index.split(':', 1)[1], flags=re.I).replace('_', ' ')
    title = e['labels'][0] if e['labels'] else fallback
    genres = []
    for hd in e['headings']:
        for rx, cats in GENRE:
            if re.search(rx, hd):
                genres += [c for c in cats if c not in genres]; break
    work = transcluded.get(index)
    rid = e['item'] or 'h' + hashlib.sha1(index.encode()).hexdigest()[:8]
    slug = f"{slugify(title, 55)}-{rid.lower()}"
    if slug in used: continue
    used.add(slug)
    has_bn = re.search('[\u0980-\u09FF]', title + ' ' + index.split(':', 1)[1])
    records.append({
        'languages': ['bn'] if has_bn else ['und'],
        'id': f'bnws-{rid}', 'slug': slug, 'title': title, 'wikidata': e['item'], 'year': e['year'],
        'genre': e['headings'][0] if e['headings'] else None, 'categories': genres or ['literature-fiction'],
        'agents': e['agents'], 'index': index, 'status': status,
        'work': work[0] if work else None, 'licence': work[1] if work else None,
    })

out = {
    'source': 'Bangla Wikisource (bn.wikisource.org)',
    'dump': f'https://dumps.wikimedia.org/bnwikisource/{DUMP_DATE}/',
    'dump_date': DUMP_DATE,
    'licence_of_metadata': 'Wikisource page text CC BY-SA 4.0; scans and transcriptions are public domain or freely licensed per Wikisource policy',
    'records': records,
}
with open(os.path.join(ROOT, 'data', 'bn_wikisource.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(json.dumps({'records': len(records), 'with_text': sum(1 for r in records if r['work']),
                  'status': Counter(r['status'] for r in records), 'translator_records': sum(1 for r in records if any(a['role'] == 'translator' for a in r['agents'])),
                  'people': len({a['slug'] for r in records for a in r['agents']})}, ensure_ascii=False))
