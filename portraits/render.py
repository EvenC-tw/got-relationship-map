import json,cv2,numpy as np,math,io,sys
from PIL import Image,ImageFilter,ImageEnhance,ImageOps
S=json.load(open('slots.json'));P=json.load(open('picks.json'))
MAN=json.load(open('manual.json')) if __import__('os').path.exists('manual.json') else {}
det=cv2.FaceDetectorYN.create('yunet.onnx','',(320,320),0.5)
N=int(sys.argv[1]) if len(sys.argv)>1 else 48
NC=int(sys.argv[2]) if len(sys.argv)>2 else 28
def load(fn):
    return cv2.cvtColor(np.array(Image.open(fn).convert('RGB')),cv2.COLOR_RGB2BGR)
def detect(im):
    h,w=im.shape[:2];det.setInputSize((w,h));_,f=det.detect(im)
    if f is None:return None
    L=f.tolist();H=[g for g in L if g[14]>=0.8] or L
    return max(H,key=lambda g:g[2]*g[3])
out={}
for slot in S:
    cid,frm=slot[0],slot[1];key=cid+'@%d.%d'%tuple(frm)
    m=MAN.get(key,{})
    if 'src' in m: fn=m['src']
    elif len(slot)>3: fn='fandom/'+slot[3].split(':',1)[1]
    else: fn=P[key]['file']
    im=load(fn)
    if 'box' in m:
        x,y,fw,fh=m['box'];ang=m.get('ang',0)
    else:
        f=detect(im)
        if 'pick' in m: f=m['pick']
        x,y,fw,fh=f[:4];ang=math.degrees(math.atan2(f[7]-f[5],f[6]-f[4]))
    cx,cy=x+fw/2,y+fh/2
    zoom=m.get('zoom',1.0)
    side=fh/0.60*zoom
    M=cv2.getRotationMatrix2D((cx,cy),ang,1.0)
    rim=cv2.warpAffine(im,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    top=y-0.19*side+m.get('dy',0)*side; left=cx-side/2+m.get('dx',0)*side
    pil=Image.fromarray(cv2.cvtColor(rim,cv2.COLOR_BGR2RGB))
    crop=pil.crop((int(left),int(top),int(left+side),int(top+side)))
    crop=ImageOps.autocontrast(crop,cutoff=1)
    crop=ImageEnhance.Color(crop).enhance(1.15)
    crop=crop.filter(ImageFilter.UnsharpMask(radius=2,percent=80,threshold=2))
    small=crop.resize((N,N),Image.LANCZOS)
    small=ImageEnhance.Contrast(small).enhance(1.08)
    q=small.quantize(colors=NC,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    q.save('out/%s.png'%key,optimize=True)
    crop.resize((192,192)).save('out/%s.crop.jpg'%key)
    out[key]=fn
json.dump(out,open('rendered.json','w'),indent=1)
# contact sheet
keys=list(out);cols=10;cell=128
sh=Image.new('RGB',(cols*cell*2,(len(keys)+cols-1)//cols*cell),'#efdfba')
for i,k in enumerate(keys):
    a=Image.open('out/%s.png'%k).convert('RGB').resize((cell-8,cell-8),Image.NEAREST)
    b=Image.open('out/%s.crop.jpg'%k).resize((cell-8,cell-8))
    X=(i%cols)*cell*2;Y=(i//cols)*cell
    sh.paste(b,(X+4,Y+4));sh.paste(a,(X+cell+4,Y+4))
sh.save('/workspace/portrait-sheet.png')
import os;tot=sum(os.path.getsize('out/%s.png'%k) for k in keys);print(len(keys),'pngs',tot,'bytes')
