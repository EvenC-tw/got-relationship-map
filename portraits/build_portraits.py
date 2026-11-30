import json,base64,re
S=json.load(open('slots.json'));P=json.load(open('picks.json'));F=json.load(open('fandom.json'));M=json.load(open('manual.json'))
FANDOM_NOTE={'Struan-Rodger.jpg':'演員照片'}
looks={};credits=[]
for slot in S:
    cid,frm,actor=slot[:3];key=cid+'@%d.%d'%tuple(frm)
    b64=base64.b64encode(open('out/%s.png'%key,'rb').read()).decode()
    src=M.get(key,{}).get('src')
    if src or len(slot)>3:
        fn=(src or 'fandom/'+slot[3].split(':',1)[1]).split('/',1)[1]
        f=F[fn]
        cr={'id':cid,'from':frm,'actor':actor.replace(' (actor)',''),'free':False,'title':fn,'author':'HBO' if fn not in FANDOM_NOTE else '不明（'+FANDOM_NOTE[fn]+'）','license':'非自由授權（影集劇照／宣傳照，合理使用）','licenseUrl':'','page':f['page'],'via':'Game of Thrones Wiki（Fandom）'}
    else:
        p=P[key]
        au=re.sub(r'\s+',' ',p['author']).strip()
        au=re.sub(r'\s*(Own work|自己的作品)\s*$','',au);au=re.sub(r'^.*?\.(jpg|jpeg|png|JPG)\s*:\s*','',au);au=re.sub(r'\s*derivative work.*$','',au).strip(' :') or (re.sub(r'^derivative work:\s*','',p['author']).strip()) or '不明'
        cr={'id':cid,'from':frm,'actor':actor,'free':True,'title':p['title'][5:],'author':au,'license':p['license'],'licenseUrl':p['licenseUrl'],'page':p['page'],'via':'Wikimedia Commons'}
    credits.append(cr)
    looks.setdefault(cid,[]).append([frm,b64,len(credits)-1])
json.dump(credits,open('credits.json','w'),ensure_ascii=False,indent=1)
C=[[c['actor'],c['author'],c['license'],c['licenseUrl'],c['page'],1 if c['free'] else 0,c['via']] for c in credits]
js='/*PORTRAITS_START*/\nvar PORTRAITS='+json.dumps(looks,separators=(',',':'))+';\nvar PORTRAIT_CREDITS='+json.dumps(C,ensure_ascii=False,separators=(',',':'))+';\n/*PORTRAITS_END*/\n'
open('../src/portraits.js','w').write(js)
ids=set(looks);print(len(ids),'chars',len(credits),'looks', sum(1 for c in credits if c['free']),'free looks',len(js),'bytes')
fc={};[fc.setdefault(c['id'],set()).add(c['free']) for c in credits]
print('all-free chars',sum(1 for v in fc.values() if v=={True}),'only-other',sum(1 for v in fc.values() if v=={False}),'mixed',sum(1 for v in fc.values() if len(v)==2))
