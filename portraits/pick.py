import json,urllib.request,os,hashlib,time,cv2,numpy as np,sys
UA={'User-Agent':'GoTMapBot/1.0 (personal fan site; github EvenC-tw)'}
YEAR={1:2011,2:2012,3:2013,4:2014,5:2015,6:2016,7:2017,8:2019}
S=json.load(open('slots.json'));C=json.load(open('cands.json'))
det=cv2.FaceDetectorYN.create('yunet.onnx','',(320,320),0.7)
os.makedirs('raw',exist_ok=True)
def dl(url):
    fn='raw/'+hashlib.md5(url.encode()).hexdigest()[:16]+'.img'
    if not os.path.exists(fn):
        for k in range(4):
            try:
                d=urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=40).read();open(fn,'wb').write(d);time.sleep(0.3);break
            except Exception as e:
                print('  retry',e,file=sys.stderr);time.sleep(3+k*5)
    return fn
def faces(fn):
    im=cv2.imread(fn)
    if im is None:return None,[]
    h,w=im.shape[:2];det.setInputSize((w,h));_,f=det.detect(im)
    return im,([] if f is None else f.tolist())
res={}
for slot in S:
    cid,frm,actor=slot[:3];key=cid+'@%d.%d'%tuple(frm)
    if len(slot)>3: continue
    tgt=YEAR[frm[0]]
    cs=C.get(actor,[])
    def pre(c):return -(abs(c['year']-tgt) if c['year'] else 5)+(1.5 if c['infobox'] else 0)
    cs=sorted(cs,key=pre,reverse=True)[:7]
    best=None
    for c in cs:
        fn=dl(c['thumb']);im,fl=faces(fn)
        if im is None or not fl:continue
        f=max(fl,key=lambda f:f[2]*f[3]);x,y,fw,fh=f[:4];sc=f[14]
        reX,reY,leX,leY,nX,nY=f[4],f[5],f[6],f[7],f[8],f[9]
        mid=(reX+leX)/2;eyed=abs(leX-reX)+1e-3;yaw=abs(nX-mid)/eyed
        big=[g for g in fl if g[2]>0.5*fw]
        q=pre(c)+min(fw,400)/100.0-yaw*6-(len(big)-1)*0.5+sc
        if fw<60:q-=5
        c2=dict(c,file=fn,face=[x,y,fw,fh],eyes=[reX,reY,leX,leY],yaw=round(yaw,2),q=round(q,2))
        if not best or q>best['q']:best=c2
    res[key]=best
    print(key,actor,best and (best['title'][5:60],best['year'],best['q'],best['yaw']),flush=True)
json.dump(res,open('picks.json','w'),ensure_ascii=False,indent=1)
