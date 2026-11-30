import json,sys,urllib.request,hashlib,os,time
UA={'User-Agent':'GoTMapBot/1.0 (personal fan site; github EvenC-tw)'}
P=json.load(open('picks.json'));C=json.load(open('cands.json'))
for arg in sys.argv[1:]:
    key,actor,title=arg.split('|')
    c=[c for c in C[actor] if c['title']=='File:'+title][0]
    fn='raw/'+hashlib.md5(c['thumb'].encode()).hexdigest()[:16]+'.img'
    if not os.path.exists(fn):open(fn,'wb').write(urllib.request.urlopen(urllib.request.Request(c['thumb'],headers=UA),timeout=40).read());time.sleep(.3)
    P[key]=dict(c,file=fn,manual=True);print(key,title)
json.dump(P,open('picks.json','w'),ensure_ascii=False,indent=1)
