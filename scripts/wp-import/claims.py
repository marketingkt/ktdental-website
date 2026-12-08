import json,re,sys
PAT=re.compile(r"(50[.,]000|1[.,]000 |1/3|one-third|1/3|decade|thousands|Top 5|top 5|first time|đầu tiên|leading|best|No\. ?1|số 1|tốt nhất|100 ?%|world-class|globally trusted|hàng đầu|duy nhất|5\.0|tiên phong|uy tín nhất|cam kết|guarantee|vĩnh viễn|trọn đời|permanent|lifetime|painless|không đau)",re.I)
def texts(o,path):
    if isinstance(o,dict):
        if o.get('_type')=='block':
            yield path,''.join(c.get('text','') for c in o.get('children',[])); return
        for k,v in o.items():
            if k.startswith('_') or k in('href','url','alt'): continue
            yield from texts(v,path)
    elif isinstance(o,list):
        for x in o: yield from texts(x,path)
    elif isinstance(o,str): yield path,o
out=[]
for l in open(sys.argv[1]):
    d=json.loads(l)
    seen=set()
    for p,t in texts(d,d['_id']):
        for m in PAT.finditer(t):
            a=max(0,m.start()-70); snip=t[a:m.end()+70].replace('\n',' ')
            k=(d['_id'],m.group(0).lower(),snip)
            if k in seen: continue
            seen.add(k); out.append((d['_id'],m.group(0),snip))
for x in out: print(x[0],'|',x[1],'|',x[2])
print(len(out))
