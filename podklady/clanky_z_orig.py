# Převod strukturovaného scrapu článků (podklady/orig2) do _data/clanky.json
import json,re,html,glob,os
D=os.path.dirname(os.path.abspath(__file__))
idx=open(D+'/orig/blog.txt').read().replace('\xa0',' ').split('\n')
# index: štítek, číslo, titulek, perex
karty=[]
for i,l in enumerate(idx):
    if re.fullmatch(r'\d\d',l.strip()) and i+3<len(idx):
        karty.append(dict(stitek=idx[i-1].strip(),c=l.strip(),titul=idx[i+1].strip(),perex=idx[i+3].strip()))
MAP={'/kalkulacka':'{B}kalkulacka/','/nabidka#LP-form':'{B}kalkulacka/#poptavka'}
def href(h):
    if h in MAP: return MAP[h]
    if h.startswith('/'): return '{B}'+h.strip('/')+'/'
    return h
def sHtml(o):
    t=html.escape(o['x'],quote=False)
    for txt,h in o.get('a',[]):
        e=html.escape(txt,quote=False)
        ext=' target="_blank" rel="noopener"' if h.startswith('http') else ''
        if e in t: t=t.replace(e,'<a href="%s"%s>%s</a>'%(href(h),ext,e),1)
    return t
out=[]
for k in karty:
    f=[g for g in glob.glob(D+'/orig2/blog__*.json')]
    slug=None
    for g in f:
        d=json.load(open(g))
        if d[0]['x']==k['titul'] or d[0]['x'].split(':')[0]==k['titul'].split(':')[0]: slug=os.path.basename(g)[6:-5]; break
    assert slug,k
    d=[o for o in d if not o.get('h')]
    c=dict(slug=slug,stitek=k['stitek'],c=k['c'],titul=d[0]['x'],perex_karta=k['perex'],perex=d[1]['x'],meta=d[2]['x'],uvod=None,bloky=[],faq=[],souv=[],zdroje=[])
    txt=open(D+'/orig/blog__%s.txt'%slug).read()
    m=re.search(r'(\d+) min čtení',txt); c['cteni']=m.group(1) if m else '6'
    rest=d[3:]; c['uvod']=sHtml(rest[0]); rest=rest[1:]
    rezim='telo'; i=0
    while i<len(rest):
        o=rest[i]; t=o['t']; x=o['x']
        if t=='H2' and x.startswith('Často kladené'): rezim='faq'; i+=1; continue
        if t=='H2' and x.startswith('Související'): rezim='souv'; i+=1; continue
        if t=='H2' and x.startswith('Redakce a zdroje'): rezim='zdroje'; i+=1; continue
        if t=='H2' and x.startswith('Pojďme vyřešit'): break
        if rezim=='telo':
            if t=='H3' and x.startswith('Chcete zjistit svou splátku'):
                c['bloky'].append(dict(t='cta')); i+=3; continue
            if t=='LI':
                typ=o.get('p','UL').lower(); items=[]
                while i<len(rest) and rest[i]['t']=='LI': items.append(sHtml(rest[i])); i+=1
                c['bloky'].append(dict(t=typ,items=items)); continue
            if t=='TABLE': c['bloky'].append(dict(t='table',rows=o['rows']))
            else: c['bloky'].append(dict(t=t.lower(),html=sHtml(o)))
        elif rezim=='faq':
            if t in('H3','SUMMARY'): c['faq'].append([x,sHtml(rest[i+1])]); i+=2; continue
        elif rezim=='souv':
            if t=='LI':
                h=(o.get('a') or [[None,None]])[0][1]
                c['souv'].append([x,href(h) if h else None])
        elif rezim=='zdroje': c['zdroje'].append(sHtml(o))
        i+=1
    out.append(c)
json.dump(out,open(D+'/../_data/clanky.json','w'),ensure_ascii=False,indent=1)
for c in out: print(c['c'],c['slug'],len(c['bloky']),len(c['faq']),len(c['souv']),[b['t'] for b in c['bloky']].count('cta'))
