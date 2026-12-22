"""Step 2. Turn font glyphs and scanned human letters into pen strokes, one file per split.
Needs data/emnist/*train*.h5, unpacked from https://storage.googleapis.com/tff-datasets-public/fed_emnist.tar.bz2"""
import numpy as np, string, glob, os, pickle, sys, h5py, cv2, time
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
from strokes import trace
LET=string.ascii_letters
def font(path):
    try:
        f=ImageFont.truetype(path,64)
        try: f.set_variation_by_axes([a['default'] for a in f.get_variation_axes()])
        except Exception: pass
        G={}
        bb=f.getbbox('x',anchor='ls'); xh=max(8,-bb[1])
        for ch in LET:
            im=Image.new('L',(220,220),0); ImageDraw.Draw(im).text((70,130),ch,fill=255,font=f,anchor='ls'); m=np.array(im)>110
            if m.sum()<12: return os.path.basename(path),None
            s=[(a-np.array([70,130],np.float32))/xh for a in trace(m)]; G[ch]=(s,f.getlength(ch)/xh)
        return os.path.basename(path)[:-4],G
    except Exception as e: return os.path.basename(path),str(e)
X1=set('acemnorsuvwxz'); 
def box(ch):   # (bottom, height) in x-heights; EMNIST loses this because it normalises size
    if ch.isupper(): return 0,1.68
    if ch in X1: return 0,1.0
    return {'t':(0,1.42),'i':(0,1.5),'j':(-.62,2.1),'g':(-.62,1.62),'p':(-.62,1.62),'q':(-.62,1.62),'y':(-.62,1.62),'f':(0,1.72)}.get(ch,(0,1.68))
def emn(a):
    img,ch=a; m=cv2.resize(img,(84,84),interpolation=cv2.INTER_CUBIC)>.45; s=trace(m)
    if not s: return None
    p=np.concatenate(s); lo,hi=p.min(0),p.max(0); h=max(hi[1]-lo[1],1); b,H=box(ch)
    if ch not in 'ilIjt' and (hi[0]-lo[0])<4: return None
    k=H/h; return [((q-[lo[0],hi[1]])*k*[1,1]-[0,b]).astype(np.float32) for q in s],float((hi[0]-lo[0])*k)
if __name__=='__main__':
    t=time.time()
    with Pool(4) as p:
        for sp in ('train','held'):
            R=dict(p.map(font,sorted(glob.glob(f'fonts/{sp}/*.ttf')))); bad=[(k,v) for k,v in R.items() if not isinstance(v,dict)]; R={k:v for k,v in R.items() if isinstance(v,dict)}
            pickle.dump(R,open(f'data/fonts_{sp}.pkl','wb')); print(sp,len(R),'fonts; skipped',bad[:6],flush=True)
        f=h5py.File(glob.glob('data/emnist/*train*.h5')[0]); C=sorted(f['examples']); rng=np.random.default_rng(0); rng.shuffle(C); print(len(C),'writers',f['examples'][C[0]]['pixels'].shape,float(np.median(f['examples'][C[0]]['pixels'][0])))
        for sp,cs in (('train',C[:900]),('held',C[-160:])):
            W={}; jobs=[]; own=[]
            for c in cs:
                px=1-f['examples'][c]['pixels'][()]; lb=f['examples'][c]['label'][()]
                for im,l in zip(px,lb):
                    if l>=10: ch=string.ascii_uppercase[l-10] if l<36 else string.ascii_lowercase[l-36]; jobs.append((im,ch)); own.append((c,ch))
            for o,g in zip(own,p.imap(emn,jobs,chunksize=200)):
                if g: W.setdefault(o[0],{}).setdefault(o[1],[]).append(g)
            pickle.dump(W,open(f'data/emn_{sp}.pkl','wb')); print(sp,len(W),'writers',sum(len(v) for w in W.values() for v in w.values()),'letters',round(time.time()-t),'s',flush=True)
