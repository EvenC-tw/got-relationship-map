import json,sys,urllib.request,hashlib,os,time,cv2,numpy as np
from PIL import Image,ImageDraw
UA={'User-Agent':'GoTMapBot/1.0 (personal fan site; github EvenC-tw)'}
C=json.load(open('cands.json'))
det=cv2.FaceDetectorYN.create('yunet.onnx','',(320,320),0.7)
actors=sys.argv[1:]
rows=[]
for a in actors:
    cs=[c for c in C[a] if a.split()[-1].lower()[:5] in c['title'].lower() and not any(b in c['title'] for b in ['Gwen John','Joshua Johnson'])][:14]
    cells=[]
    for i,c in enumerate(cs):
        fn='raw/'+hashlib.md5(c['thumb'].encode()).hexdigest()[:16]+'.img'
        if not os.path.exists(fn):
            try:open(fn,'wb').write(urllib.request.urlopen(urllib.request.Request(c['thumb'],headers=UA),timeout=40).read());time.sleep(.3)
            except Exception as e:print(e);continue
        try:im=np.array(Image.open(fn).convert('RGB'))
        except: continue
        h,w=im.shape[:2];det.setInputSize((w,h));_,f=det.detect(cv2.cvtColor(im,cv2.COLOR_RGB2BGR))
        if f is None:continue
        g=max(f.tolist(),key=lambda g:g[2]*g[3]);x,y,fw,fh=g[:4];s=fh*1.8
        t=Image.fromarray(im).crop((int(x+fw/2-s/2),int(y-.25*s),int(x+fw/2+s/2),int(y+.75*s))).resize((120,120))
        d=ImageDraw.Draw(t);d.rectangle((0,0,60,12),fill='black');d.text((2,0),'%d %s %d'%(i,c['year'],fw),fill='white')
        cells.append(t);print(a,i,c['title'][5:80],c['year'],int(fw))
    rows.append(cells)
W=max(len(r) for r in rows)
S=Image.new('RGB',(W*122,len(rows)*122),'white')
for j,r in enumerate(rows):
    for i,t in enumerate(r):S.paste(t,(i*122,j*122))
S.save('/workspace/review.png')
