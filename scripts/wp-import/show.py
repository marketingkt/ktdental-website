import json,sys
d=json.load(open(sys.argv[1]))
sec=None
for w in d:
    if w['section']!=sec: sec=w['section']; print(f"\n===== section {sec} bg={w['bg']}")
    t=w['type'].split('.')[0]
    if t in('spacer','divider'): continue
    print(f"-- {t}")
    for n,b in w['blocks']: print(f"   [{n}] {b}")
    if w['text']: print(f"   ~ {w['text']}")
    for i in w['imgs']: print(f"   <img {i['src']} #{i['id']} alt={i['alt']!r}>")
    for l in w['links']:
        if l['href'] and not l['href'].startswith('javascript'): print(f"   -> {l['text']!r} {l['href']}")
