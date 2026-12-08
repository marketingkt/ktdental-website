#!/usr/bin/env python3
"""Check that every human-readable string in dataset.ndjson exists verbatim on the old site snapshot.
Usage: python3 -I verify_seed.py <snapshot_dir> <dataset.ndjson>
"""
import glob
import json
import re
import sys
import unicodedata

from bs4 import BeautifulSoup

SNAP, DS = sys.argv[1], sys.argv[2]


def n(s):
    s = unicodedata.normalize("NFKC", s)
    s = s.replace(" ", " ")
    return re.sub(r"\s+", " ", s).strip()


parts = []
for f in glob.glob(f"{SNAP}/html/*.html"):
    soup = BeautifulSoup(open(f, encoding="utf-8").read(), "lxml")
    for t in soup(["script", "style"]):
        t.decompose()
    for br in soup.find_all("br"):
        br.replace_with(" ")
    parts.append(soup.get_text(" "))
    parts.append(soup.get_text(""))
for f in glob.glob(f"{SNAP}/wp/*.json"):
    try:
        data = json.load(open(f))
    except Exception:
        continue
    if not isinstance(data, list):
        continue
    for x in data:
        for k in ("title", "content", "excerpt", "caption"):
            v = (x.get(k) or {}).get("rendered") if isinstance(x.get(k), dict) else None
            if v:
                parts.append(BeautifulSoup(v, "lxml").get_text(" "))
                parts.append(BeautifulSoup(v, "lxml").get_text(""))
        if x.get("alt_text"):
            parts.append(x["alt_text"])
meta = json.load(open(f"{SNAP}/meta.json"))
for v in meta.values():
    parts += [x for x in v.values() if isinstance(x, str)]
for f in glob.glob(f"{SNAP}/html/*.html"):
    parts += re.findall(r'alt="([^"]*)"', open(f, encoding="utf-8").read())
corpus = n(" \n ".join(parts))

SKIP = {"_id", "_type", "_key", "_ref", "_sanityAsset", "href", "url", "current", "publishedAt", "language", "procedureType",
        "bodyLocation", "variant", "tone", "imagePosition", "style", "listItem", "whatsappUrl", "mapUrl", "facebook", "instagram", "youtube"}

report = json.load(open(DS.replace("dataset.ndjson", "_report.json")))
filled_alts = {a["alt"] for a in report["altFilled"]}

missing = []


def check(s, where):
    if not s or not s.strip():
        return
    if n(s) not in corpus:
        missing.append((where, s))


def walk(o, where, doc):
    if isinstance(o, dict):
        if o.get("_type") == "block":
            text = "".join(c.get("text", "") for c in o.get("children", []))
            check(text, where + ".block")
            return
        for k, v in o.items():
            if k in SKIP:
                continue
            if k == "alt" and v in filled_alts:
                continue
            walk(v, f"{where}.{k}", doc)
    elif isinstance(o, list):
        for i, x in enumerate(o):
            walk(x, f"{where}[{i}]", doc)
    elif isinstance(o, str):
        check(o, where)


count = 0
for line in open(DS, encoding="utf-8"):
    d = json.loads(line)
    count += 1
    walk(d, d["_id"], d)

print(f"{count} docs checked; {len(missing)} strings not found verbatim")
for w, s in missing:
    print(" -", w, "|", s[:160])
