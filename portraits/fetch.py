import json,urllib.request,urllib.parse,re,html,sys
UA={'User-Agent':'GoTMapBot/1.0 (personal fan site; contact via github EvenC-tw)'}
def get(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=30))
A=json.load(open('actors.json'))
names=sorted({n for v in A.values() for n in v})
res={}
for i in range(0,len(names),40):
    chunk=names[i:i+40]
    q=get('https://en.wikipedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','redirects':1,'prop':'pageimages','piprop':'name|original','titles':'|'.join(chunk)}))
    norm={x['from']:x['to'] for x in q['query'].get('normalized',[])}
    red={x['from']:x['to'] for x in q['query'].get('redirects',[])}
    pages={p['title']:p for p in q['query']['pages'].values()}
    for n in chunk:
        t=norm.get(n,n);t=red.get(t,t);p=pages.get(t,{})
        res[n]={'title':t,'file':p.get('pageimage'),'missing':'missing' in p}
files=[v['file'] for v in res.values() if v['file']]
meta={}
for i in range(0,len(files),40):
    chunk=files[i:i+40]
    q=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':800,'titles':'|'.join('File:'+f for f in chunk)}))
    norm={x['to']:x['from'] for x in q['query'].get('normalized',[])}
    for p in q['query']['pages'].values():
        ii=(p.get('imageinfo') or [None])[0]
        if not ii: continue
        em=ii.get('extmetadata',{})
        clean=lambda k:re.sub('<[^>]+>','',html.unescape(em.get(k,{}).get('value',''))).strip()
        meta[p['title'][5:]]={'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl'),'w':ii['width'],'h':ii['height'],'author':clean('Artist'),'license':clean('LicenseShortName'),'licenseUrl':clean('LicenseUrl'),'date':clean('DateTimeOriginal')[:40]}
for n,v in res.items():
    if v['file']:
        f=v['file'].replace('_',' ')
        v.update(meta.get(f,{'nometa':True}))
json.dump(res,open('wiki.json','w'),ensure_ascii=False,indent=1)
for n in names:
    v=res[n];print(n,'|',v.get('file'),'|',v.get('license'),'|',(v.get('author') or '')[:40], '| MISSING' if v['missing'] else '')
