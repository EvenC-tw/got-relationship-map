import json,urllib.request,urllib.parse,re,html,time
UA={'User-Agent':'GoTMapBot/1.0 (personal fan site; github EvenC-tw)'}
def get(u):
    for k in range(3):
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
        except Exception as e: time.sleep(2)
    raise
S=json.load(open('slots.json'));W=json.load(open('wiki.json'))
FREE=re.compile(r'^(CC BY(-SA)? [0-9.]+( [a-z]+)?|CC0|Public domain|PD.*)$',re.I)
out={}
for slot in S:
    actor=slot[2]
    if len(slot)>3: continue
    if actor in out: continue
    sur=actor.split()[-1]
    titles=set()
    q=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','list':'search','srnamespace':6,'srlimit':40,'srsearch':'"%s" filetype:bitmap'%actor}))
    for x in q['query']['search']:titles.add(x['title'])
    wk=[v for k,v in W.items() if k.startswith(actor)]
    for v in wk:
        if v.get('file'):titles.add('File:'+v['file'].replace('_',' '))
    titles=[t for t in titles if sur.lower()[:5] in t.lower() or any(v.get('file') and t=='File:'+v['file'].replace('_',' ') for v in wk)]
    cands=[]
    for i in range(0,len(titles),40):
        q=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':1200,'titles':'|'.join(titles[i:i+40])}))
        for p in q['query']['pages'].values():
            ii=(p.get('imageinfo') or [None])[0]
            if not ii:continue
            em=ii.get('extmetadata',{})
            cl=lambda k:re.sub(r'\s+',' ',re.sub('<[^>]+>','',html.unescape(em.get(k,{}).get('value','')))).strip()
            lic=cl('LicenseShortName')
            if not FREE.match(lic):continue
            d=cl('DateTimeOriginal')+' '+cl('DateTime');m=re.search(r'(19|20)\d\d',cl('DateTimeOriginal')) or re.search(r'(19|20)\d\d',p['title']) or re.search(r'(19|20)\d\d',cl('DateTime'))
            cands.append({'title':p['title'],'thumb':ii.get('thumburl') or ii['url'],'page':ii['descriptionurl'],'w':ii['width'],'h':ii['height'],'author':cl('Artist')[:120],'license':lic,'licenseUrl':cl('LicenseUrl'),'year':int(m.group(0)) if m else None,'infobox':any(v.get('file') and p['title']=='File:'+v['file'].replace('_',' ') for v in wk)})
    out[actor]=cands
    print(actor,len(cands),sum(c['infobox'] for c in cands))
json.dump(out,open('cands.json','w'),ensure_ascii=False,indent=1)
