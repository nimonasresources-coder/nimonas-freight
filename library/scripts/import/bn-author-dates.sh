#!/usr/bin/env bash
# Refresh data/bn_author_dates.json: death and birth years of Bangla Wikisource authors from Wikidata.
# Used by scripts/lib/rights.mjs, because the Wikisource dump itself carries no dates (author pages read them from Wikidata).
set -euo pipefail
cd "$(dirname "$0")/../.."
Q='SELECT ?page ?death ?birth WHERE { ?article schema:about ?item; schema:isPartOf <https://bn.wikisource.org/>; schema:name ?page. FILTER(STRSTARTS(?page, "লেখক:")) OPTIONAL { ?item wdt:P570 ?death } OPTIONAL { ?item wdt:P569 ?birth } }'
curl -s -G https://query.wikidata.org/sparql --data-urlencode "query=$Q" -H 'Accept: text/csv' -A 'nimonas-library-rights-check/1.0' | python3 -c '
import csv, json, re, sys
old = json.load(open("data/bn_author_dates.json"))
died, born = {}, {}
for r in csv.DictReader(sys.stdin):
    n = r["page"][len("লেখক:"):]
    for col, store in (("death", died), ("birth", born)):
        v = r[col] or ""
        m = re.match(r"(-?)(\d{1,4})-", v)
        if m: y = -int(m.group(2)) if m.group(1) else int(m.group(2)); store[n] = max(store.get(n, y), y) if col == "death" else min(store.get(n, y), y)
json.dump({**old, "died": dict(sorted(died.items())), "born": dict(sorted(born.items()))}, open("data/bn_author_dates.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(died), "death years,", len(born), "birth years")'
