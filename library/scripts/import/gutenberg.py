#!/usr/bin/env python3
"""Select the Project Gutenberg records for the NIMONAS catalogue.

Inputs (official Project Gutenberg feeds, downloaded by the caller):
  pg_catalog.csv      https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv
  rdf-files.tar.bz2   https://www.gutenberg.org/cache/epub/feeds/rdf-files.tar.bz2
Outputs:
  data/pg_catalog_extract.csv  rows copied verbatim from pg_catalog.csv
  data/pg_popularity.json      Project Gutenberg's own "downloads in the last 30 days" figure per English text e-book
  data/pg_catalog_en.csv.gz    every English text e-book row (verbatim), for the full catalogue served on demand at /ebook/<id>/

Selection (nothing is invented; every row is an unmodified catalogue row):
  * the TOP_EN most-downloaded English text e-books (by PG's 30-day download count),
  * every text whose subjects or bookshelves mention Bengal/Bengali (Bangla literature in translation, Bengal history),
  * every row already in the previous extract (so existing URLs keep working).
Usage: python3 scripts/import/gutenberg.py pg_catalog.csv rdf-files.tar.bz2 [TOP_EN]
"""
import csv, gzip, io, json, re, sys, tarfile, datetime, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
cat_file, rdf_file = sys.argv[1], sys.argv[2]
TOP_EN = int(sys.argv[3]) if len(sys.argv) > 3 else 6000

downloads = {}
rx = re.compile(rb'<pgterms:downloads[^>]*>(\d+)<')
with tarfile.open(rdf_file, 'r|bz2') as t:
    for m in t:
        mm = re.search(r'pg(\d+)\.rdf$', m.name)
        if m.isfile() and mm:
            x = rx.search(t.extractfile(m).read())
            if x:
                downloads[int(mm.group(1))] = int(x.group(1))

with open(cat_file, encoding='utf-8', newline='') as f:
    reader = csv.DictReader(f)
    fields = reader.fieldnames
    rows = list(reader)

out_path = os.path.join(ROOT, 'data', 'pg_catalog_extract.csv')
keep = set()
if os.path.exists(out_path):
    with open(out_path, encoding='utf-8', newline='') as f:
        keep = {int(r['Text#']) for r in csv.DictReader(f)}

texts = [r for r in rows if r['Type'] == 'Text']
en = sorted((r for r in texts if r['Language'] == 'en'), key=lambda r: -downloads.get(int(r['Text#']), 0))
keep |= {int(r['Text#']) for r in en[:TOP_EN]}
bengal = re.compile(r'Bengal|Bangla|Tagore', re.I)
keep |= {int(r['Text#']) for r in texts if bengal.search(r['Subjects'] + ' ' + r['Bookshelves'])}

selected = sorted((r for r in rows if int(r['Text#']) in keep), key=lambda r: int(r['Text#']))
with open(out_path, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields, lineterminator='\n')
    w.writeheader()
    w.writerows(selected)

pop = {
    'source': 'Project Gutenberg RDF catalogue (pgterms:downloads)',
    'source_url': 'https://www.gutenberg.org/cache/epub/feeds/rdf-files.tar.bz2',
    'metric': 'Downloads from gutenberg.org in the last 30 days, as published by Project Gutenberg',
    'fetched': datetime.date.today().isoformat(),
    'counts': {str(int(r['Text#'])): downloads[int(r['Text#'])] for r in selected + en if int(r['Text#']) in downloads},
}
with gzip.open(os.path.join(ROOT, 'data', 'pg_catalog_en.csv.gz'), 'wt', encoding='utf-8', newline='', compresslevel=9) as f:
    w = csv.DictWriter(f, fieldnames=fields, lineterminator='\n')
    w.writeheader()
    w.writerows(sorted(en, key=lambda r: int(r['Text#'])))
with open(os.path.join(ROOT, 'data', 'pg_popularity.json'), 'w', encoding='utf-8') as f:
    json.dump(pop, f, separators=(',', ':'))
print(json.dumps({'catalogue_rows': len(rows), 'selected': len(selected), 'top_en': TOP_EN, 'english_total': len(en),
                  'bengal_related': sum(1 for r in selected if bengal.search(r['Subjects'] + ' ' + r['Bookshelves']))}))
