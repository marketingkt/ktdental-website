import sys, re, json
from bs4 import BeautifulSoup
CDN=re.compile(r'https://cdn-[^/]+/[^/]+/assets/images/optimized/rev-[^/]+/')
def fix(u): return CDN.sub('https://',u or '')
html=open(sys.argv[1],encoding='utf-8').read()
s=BeautifulSoup(html,'lxml')
for t in s(['script','style','noscript']): t.decompose()
mode=sys.argv[2] if len(sys.argv)>2 else 'page'
if mode=='page':
    root = s.find(attrs={'data-elementor-type':re.compile('wp-page|wp-post|single-post')}) or s.body
else:
    root = s.find(attrs={'data-elementor-type':mode}) or s.body
out=[]
def bg(el):
    st=el.get('style','') + ' ' + (el.get('data-settings') or '')
    m=re.findall(r'(https?:[^"\')\s]+\.(?:jpg|jpeg|png|webp|svg))',st.replace('\\/','/'))
    return [fix(x) for x in m]
top = root.find_all(attrs={'data-element_type':'container'}, recursive=True)
for w in root.find_all(class_='elementor-widget'):
    if w.find_parent(class_='elementor-widget'): continue
    sec = w.find_parents(attrs={'data-element_type':'container'})
    secid = sec[-1].get('data-id') if sec else None
    typ=w.get('data-widget_type','')
    imgs=[]
    for im in w.find_all('img'):
        u=fix(im.get('nitro-lazy-src') or im.get('data-src') or im.get('src'))
        if u.startswith('data:'): continue
        m=re.search(r'wp-image-(\d+)',' '.join(im.get('class',[])))
        imgs.append({'src':u,'alt':im.get('alt',''),'id':m.group(1) if m else None})
    links=[{'text':a.get_text(' ',strip=True),'href':a.get('href')} for a in w.find_all('a') if a.get('href')]
    # text with block separation
    for br in w.find_all('br'): br.replace_with('\n')
    blocks=[]
    for b in w.find_all(['h1','h2','h3','h4','h5','h6','p','li','summary','figcaption','blockquote','td','th']):
        if b.find_parent(['p','li','h1','h2','h3','h4','h5','h6','td','th']) : continue
        t=re.sub(r'[ \t]+',' ',b.get_text('',strip=False)).strip()
        if t: blocks.append([b.name,t])
    txt=w.get_text(' ',strip=True)
    out.append({'section':secid,'type':typ,'blocks':blocks,'text':txt if not blocks else None,'imgs':imgs,'links':links,'bg':[x for p in w.find_parents(attrs={'data-element_type':'container'}) for x in bg(p)][:3]})
json.dump(out,sys.stdout,ensure_ascii=False,indent=1)
